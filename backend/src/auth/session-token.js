import { createHash, randomBytes } from 'node:crypto';

const DEFAULT_TTL_SECONDS = 12 * 60 * 60;

/**
 * Create a high-entropy opaque session token.
 * The raw token is returned once for the caller to deliver over TLS.
 * Persist only tokenHash in the sessions table.
 */
export function createSessionToken({ ttlSeconds = DEFAULT_TTL_SECONDS, now = Date.now() } = {}) {
  if (!Number.isSafeInteger(ttlSeconds) || ttlSeconds < 60 || ttlSeconds > 30 * 24 * 60 * 60) {
    throw new RangeError('Session TTL must be between 60 seconds and 30 days');
  }
  if (!Number.isFinite(now)) {
    throw new TypeError('Session clock must be a finite timestamp');
  }

  const token = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(token, 'utf8').digest('hex');
  const expiresAt = new Date(now + ttlSeconds * 1000);

  return Object.freeze({ token, tokenHash, expiresAt });
}

export function hashSessionToken(token) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
    throw new TypeError('Session token is malformed');
  }
  return createHash('sha256').update(token, 'utf8').digest('hex');
}
