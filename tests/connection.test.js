/**
 * Connection configuration unit tests — no TradingView connection needed.
 */
import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';

const ORIGINAL_ENV = { ...process.env };

function restoreEnv() {
  for (const key of Object.keys(process.env)) {
    if (!(key in ORIGINAL_ENV)) delete process.env[key];
  }
  Object.assign(process.env, ORIGINAL_ENV);
}

async function importConnection() {
  return import(`../src/connection.js?test=${Date.now()}-${Math.random()}`);
}

describe('connection defaults', () => {
  afterEach(restoreEnv);

  it('defaults CDP host to resolved host.docker.internal IP when explicitly marked as containerized', async () => {
    delete process.env.TV_CDP_HOST;
    delete process.env.CDP_HOST;
    process.env.TV_MCP_IN_CONTAINER = '1';
    process.env.TV_HOST_DOCKER_INTERNAL_IP = '192.0.2.20';

    const { CDP_HOST, defaultCdpHost, isRunningInContainer, resolveHostDockerInternal } = await importConnection();

    assert.equal(isRunningInContainer(), true);
    assert.equal(resolveHostDockerInternal(), '192.0.2.20');
    assert.equal(defaultCdpHost(), '192.0.2.20');
    assert.equal(CDP_HOST, '192.0.2.20');
  });

  it('defaults CDP host to 127.0.0.1 when explicitly marked as non-containerized', async () => {
    delete process.env.TV_CDP_HOST;
    delete process.env.CDP_HOST;
    process.env.TV_MCP_IN_CONTAINER = 'false';

    const { CDP_HOST, defaultCdpHost, isRunningInContainer } = await importConnection();

    assert.equal(isRunningInContainer(), false);
    assert.equal(defaultCdpHost(), '127.0.0.1');
    assert.equal(CDP_HOST, '127.0.0.1');
  });

  it('keeps explicit TV_CDP_HOST override above container detection', async () => {
    process.env.TV_MCP_IN_CONTAINER = '1';
    process.env.TV_CDP_HOST = '192.0.2.10';
    delete process.env.CDP_HOST;

    const { CDP_HOST } = await importConnection();

    assert.equal(CDP_HOST, '192.0.2.10');
  });
});
