import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { createApp } from '../src/app.js';

async function withServer(t, app, run) {
  const server = createServer(app);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const address = server.address();
  return run(`http://127.0.0.1:${address.port}`);
}

test('liveness endpoint responds without database', async (t) => {
  await withServer(t, createApp(), async (base) => {
    const response = await fetch(`${base}/api/v1/health/live`);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).status, 'ok');
  });
});

test('readiness fails closed when database is not configured', async (t) => {
  await withServer(t, createApp(), async (base) => {
    const response = await fetch(`${base}/api/v1/health/ready`);
    assert.equal(response.status, 503);
  });
});

test('catalog lists the four supported networks', async (t) => {
  await withServer(t, createApp(), async (base) => {
    const response = await fetch(`${base}/api/v1/catalog/networks`);
    const body = await response.json();
    assert.deepEqual(body.networks.map((item) => item.code), ['mtn', 'airtel', 'glo', '9mobile']);
  });
});

test('live ordering is disabled until provider integration is configured', async (t) => {
  await withServer(t, createApp(), async (base) => {
    const response = await fetch(`${base}/api/v1/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ network: 'mtn', amount: 100 })
    });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error.code, 'ORDERING_NOT_ENABLED');
  });
});

test('malformed JSON is rejected', async (t) => {
  await withServer(t, createApp(), async (base) => {
    const response = await fetch(`${base}/api/v1/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{not-json'
    });
    assert.equal(response.status, 400);
  });
});
