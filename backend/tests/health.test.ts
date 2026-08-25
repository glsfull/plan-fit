import assert from 'node:assert/strict';
import test from 'node:test';
import type { AddressInfo } from 'node:net';
import { createApp } from '../src/app';
import { buildHealthStatus } from '../src/modules/health/health.controller';

test('buildHealthStatus reports an ok status and floors the uptime', () => {
  const status = buildHealthStatus('0.1.0', 12.9);
  assert.deepEqual(status, {
    status: 'ok',
    service: 'plan-fit-backend',
    version: '0.1.0',
    uptimeSeconds: 12,
  });
});

test('GET /api/health responds with 200 and a JSON body', async () => {
  const server = createApp().listen(0);
  try {
    const { port } = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(response.status, 200);
    const body = (await response.json()) as { status: string; service: string };
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'plan-fit-backend');
  } finally {
    server.close();
  }
});

test('unknown routes respond with 404 JSON', async () => {
  const server = createApp().listen(0);
  try {
    const { port } = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${port}/api/does-not-exist`);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error: 'Not Found' });
  } finally {
    server.close();
  }
});
