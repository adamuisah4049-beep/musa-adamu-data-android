import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { createSessionToken, hashSessionToken } from '../src/auth/session-token.js';
import { requireSession } from '../src/auth/require-session.js';

async function withServer(t, middleware, run) {
  const server = createServer((req, res) => {
    middleware(req, res, () => {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ userId: req.auth.userId }));
    });
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return run(`http://127.0.0.1:${server.address().port}`);
}

test('session tokens are random opaque values and only their hashes are persisted', () => {
  const first = createSessionToken({ now: 1_000_000, ttlSeconds: 3600 });
  const second = createSessionToken({ now: 1_000_000, ttlSeconds: 3600 });

  assert.match(first.token, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(first.token, second.token);
  assert.equal(first.tokenHash, hashSessionToken(first.token));
  assert.notEqual(first.tokenHash, first.token);
  assert.equal(first.expiresAt.toISOString(), new Date(4_600_000).toISOString());
});

test('session token creation rejects unsafe TTL values', () => {
  assert.throws(() => createSessionToken({ ttlSeconds: 0 }), { name: 'RangeError' });
  assert.throws(() => createSessionToken({ ttlSeconds: 31 * 24 * 60 * 60 }), { name: 'RangeError' });
  assert.throws(() => hashSessionToken('short'), { name: 'TypeError' });
});

test('session middleware rejects missing and malformed bearer tokens', async (t) => {
  const pool = { query: async () => { throw new Error('must not query'); } };
  await withServer(t, requireSession({ pool }), async (base) => {
    const missing = await fetch(base);
    assert.equal(missing.status, 401);
    assert.equal((await missing.json()).error.code, 'AUTHENTICATION_REQUIRED');

    const malformed = await fetch(base, { headers: { authorization: 'Bearer not-a-token' } });
    assert.equal(malformed.status, 401);
  });
});

test('session middleware accepts only active verified users with an unexpired session', async (t) => {
  const session = createSessionToken();
  let receivedHash;
  const pool = {
    async query(sql, values) {
      assert.match(sql, /revoked_at IS NULL/);
      assert.match(sql, /phone_verified_at IS NOT NULL/);
      receivedHash = values[0];
      return { rowCount: 1, rows: [{ user_id: 'user-123' }] };
    }
  };

  await withServer(t, requireSession({ pool }), async (base) => {
    const response = await fetch(base, {
      headers: { authorization: `Bearer ${session.token}` }
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { userId: 'user-123' });
    assert.equal(receivedHash, session.tokenHash);
    assert.notEqual(receivedHash, session.token);
  });
});

test('session middleware rejects expired, revoked, or unverified sessions', async (t) => {
  const session = createSessionToken();
  const pool = { query: async () => ({ rowCount: 0, rows: [] }) };

  await withServer(t, requireSession({ pool }), async (base) => {
    const response = await fetch(base, {
      headers: { authorization: `Bearer ${session.token}` }
    });
    assert.equal(response.status, 401);
    assert.equal((await response.json()).error.code, 'AUTHENTICATION_REQUIRED');
  });
});

test('session middleware fails closed when the database is unavailable', async (t) => {
  const session = createSessionToken();
  const pool = { query: async () => { throw new Error('private database details'); } };

  await withServer(t, requireSession({ pool }), async (base) => {
    const response = await fetch(base, {
      headers: { authorization: `Bearer ${session.token}` }
    });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error.code, 'AUTHENTICATION_UNAVAILABLE');
  });
});
