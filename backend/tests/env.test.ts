import assert from 'node:assert/strict';
import test from 'node:test';
import { loadConfig } from '../src/config/env';

function withEnv(values: Record<string, string | undefined>, run: () => void): void {
  const previous = { ...process.env };
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    run();
  } finally {
    process.env = previous;
  }
}

test('loadConfig falls back to local development defaults', () => {
  withEnv({ NODE_ENV: undefined, PORT: undefined, DATABASE_URL: undefined }, () => {
    const config = loadConfig();
    assert.equal(config.nodeEnv, 'development');
    assert.equal(config.port, 3001);
    assert.match(config.databaseUrl, /^postgresql:\/\//);
  });
});

test('loadConfig rejects a non-numeric PORT', () => {
  withEnv({ PORT: 'not-a-port' }, () => {
    assert.throws(() => loadConfig(), /PORT must be a positive integer/);
  });
});

test('loadConfig rejects an unknown NODE_ENV', () => {
  withEnv({ NODE_ENV: 'staging' }, () => {
    assert.throws(() => loadConfig(), /NODE_ENV must be one of/);
  });
});
