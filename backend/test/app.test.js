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

test('proxy trust is disabled by default and can be set explicitly', () => {
  assert.equal(createApp().get('trust proxy'), false);
  assert.equal(createApp({ trustProxy: 1 }).get('trust proxy'), 1);
});

test('liveness endpoint responds without database', async (t) => {
  await withServer(t, createApp(), async (base) => {
    const response = await fetch(`${base}/api/v1/health/live`);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).status, 'ok');
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('x-powered-by'), null);
  });
});

test('readiness fails closed when database is not configured', async (t) => {
  await withServer(t, createApp(), async (base) => {
    const response = await fetch(`${base}/api/v1/health/ready`);
    assert.equal(response.status, 503);
  });
});

test('readiness succeeds only after a database query succeeds', async (t) => {
  const pool = { query: async (sql) => {
    assert.equal(sql, 'SELECT 1');
    return { rowCount: 1 };
  } };
  await withServer(t, createApp({ pool }), async (base) => {
    const response = await fetch(`${base}/api/v1/health/ready`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ready', database: 'connected' });
  });
});

test('readiness hides database failure details and fails closed', async (t) => {
  const pool = { query: async () => { throw new Error('private database detail'); } };
  await withServer(t, createApp({ pool }), async (base) => {
    const response = await fetch(`${base}/api/v1/health/ready`);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { status: 'not_ready', reason: 'database_unavailable' });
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

test('oversized JSON payloads are rejected with a stable response', async (t) => {
  await withServer(t, createApp(), async (base) => {
    const response = await fetch(`${base}/api/v1/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ data: 'x'.repeat(17 * 1024) })
    });
    assert.equal(response.status, 413);
    assert.equal((await response.json()).error.code, 'PAYLOAD_TOO_LARGE');
  });
});

test('unknown API routes return a stable JSON 404', async (t) => {
  await withServer(t, createApp(), async (base) => {
    const response = await fetch(`${base}/api/v1/does-not-exist`);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), {
      error: { code: 'NOT_FOUND', message: 'Ba a samu wannan hanyar API ba.' }
    });
  });
});

test('browser requests are rejected unless their origin is allow-listed', async (t) => {
  await withServer(t, createApp({ corsOrigins: ['https://musa.example'] }), async (base) => {
    const allowed = await fetch(`${base}/api/v1/catalog/networks`, {
      headers: { origin: 'https://musa.example' }
    });
    assert.equal(allowed.status, 200);
    assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://musa.example');

    const denied = await fetch(`${base}/api/v1/catalog/networks`, {
      headers: { origin: 'https://attacker.example' }
    });
    assert.equal(denied.status, 403);
    assert.equal((await denied.json()).error.code, 'ORIGIN_NOT_ALLOWED');
  });
});

test('allowed CORS preflight is answered without reaching an API route', async (t) => {
  await withServer(t, createApp({ corsOrigins: ['https://musa.example'] }), async (base) => {
    const response = await fetch(`${base}/api/v1/orders`, {
      method: 'OPTIONS',
      headers: {
        origin: 'https://musa.example',
        'access-control-request-method': 'POST',
        'access-control-request-headers': 'content-type,idempotency-key'
      }
    });
    assert.equal(response.status, 204);
    assert.equal(response.headers.get('access-control-allow-origin'), 'https://musa.example');
  });
});


test('logout requires an authenticated session and revokes only its token hash', async (t) => {
  const { createSessionToken } = await import('../src/auth/session-token.js');
  const session = createSessionToken();
  const calls = [];
  const pool = {
    async query(sql, values) {
      calls.push({ sql, values });
      if (sql.includes('SELECT s.user_id')) {
        return { rowCount: 1, rows: [{ user_id: 'user-logout' }] };
      }
      if (sql.includes('UPDATE sessions SET revoked_at')) {
        return { rowCount: 1, rows: [] };
      }
      throw new Error('Unexpected query');
    }
  };

  await withServer(t, createApp({ pool }), async (base) => {
    const missing = await fetch(`${base}/api/v1/auth/logout`, { method: 'POST' });
    assert.equal(missing.status, 401);

    const response = await fetch(`${base}/api/v1/auth/logout`, {
      method: 'POST',
      headers: { authorization: `Bearer ${session.token}` }
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'signed_out' });
    assert.equal(calls.length, 2);
    assert.match(calls[1].sql, /revoked_at = NOW\(\)/);
    assert.deepEqual(calls[1].values, [session.tokenHash]);
    assert.notEqual(calls[1].values[0], session.token);
  });
});

test('logout fails closed when database is not configured', async (t) => {
  await withServer(t, createApp(), async (base) => {
    const response = await fetch(`${base}/api/v1/auth/logout`, { method: 'POST' });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error.code, 'AUTHENTICATION_UNAVAILABLE');
  });
});


test('OTP request endpoint has a dedicated five-attempt window limit', async (t) => {
  await withServer(t, createApp(), async (base) => {
    const statuses = [];
    for (let i = 0; i < 6; i += 1) {
      const response = await fetch(`${base}/api/v1/auth/otp/request`, { method: 'POST' });
      statuses.push(response.status);
    }
    assert.deepEqual(statuses, [503, 503, 503, 503, 503, 429]);
    const limited = await fetch(`${base}/api/v1/auth/otp/request`, { method: 'POST' });
    assert.equal(limited.status, 429);
    assert.equal((await limited.json()).error.code, 'OTP_REQUEST_RATE_LIMITED');
  });
});

test('OTP verify endpoint has a dedicated ten-attempt window limit', async (t) => {
  await withServer(t, createApp(), async (base) => {
    const statuses = [];
    for (let i = 0; i < 11; i += 1) {
      const response = await fetch(`${base}/api/v1/auth/otp/verify`, { method: 'POST' });
      statuses.push(response.status);
    }
    assert.deepEqual(statuses, [...Array(10).fill(503), 429]);
    const limited = await fetch(`${base}/api/v1/auth/otp/verify`, { method: 'POST' });
    assert.equal(limited.status, 429);
    assert.equal((await limited.json()).error.code, 'OTP_VERIFY_RATE_LIMITED');
  });
});
