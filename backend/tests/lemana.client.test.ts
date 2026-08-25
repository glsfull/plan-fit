import assert from 'node:assert/strict';
import test from 'node:test';
import { LemanaClient, LemanaCredentialsMissingError } from '../src/modules/catalog/lemana.client';

const configured = {
  tokenUrl: 'https://partners.auth.lemanapro.ru/realms/partner/protocol/openid-connect/token',
  clientId: 'id',
  clientSecret: 'secret',
};

function fakeFetch(payload: unknown, status = 200) {
  const calls: Array<{ url: string; body: string }> = [];
  const impl = (async (url: string | URL, init?: RequestInit) => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
    // record the outgoing request for assertions
    ...(calls.push({ url: String(url), body: String(init?.body) }), {}),
  })) as unknown as typeof fetch;
  return { impl, calls };
}

test('getAccessToken throws when credentials are not configured', async () => {
  const client = new LemanaClient({ ...configured, clientId: undefined, clientSecret: undefined });
  assert.equal(client.isConfigured(), false);
  await assert.rejects(() => client.getAccessToken(), LemanaCredentialsMissingError);
});

test('getAccessToken performs a client_credentials exchange', async () => {
  const { impl, calls } = fakeFetch({ access_token: 'jwt-value', expires_in: 300 });
  const client = new LemanaClient(configured, impl, () => 1_000);

  const token = await client.getAccessToken();

  assert.equal(token.value, 'jwt-value');
  // 300s lifetime minus the 30s refresh skew
  assert.equal(token.expiresAt, 1_000 + 270_000);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, configured.tokenUrl);
  assert.match(calls[0].body, /grant_type=client_credentials/);
});

test('getAccessToken reuses the cached token until it expires', async () => {
  const { impl, calls } = fakeFetch({ access_token: 'jwt-value', expires_in: 300 });
  let now = 1_000;
  const client = new LemanaClient(configured, impl, () => now);

  await client.getAccessToken();
  await client.getAccessToken();
  assert.equal(calls.length, 1, 'second call should be served from the cache');

  now += 300_000;
  await client.getAccessToken();
  assert.equal(calls.length, 2, 'an expired token must be refreshed');
});

test('getAccessToken surfaces a non-2xx token response', async () => {
  const { impl } = fakeFetch({ error: 'invalid_client' }, 401);
  const client = new LemanaClient(configured, impl);
  await assert.rejects(() => client.getAccessToken(), /status 401/);
});
