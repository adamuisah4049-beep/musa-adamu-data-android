import { hashSessionToken } from './session-token.js';

/**
 * Require a valid, non-revoked session belonging to an active, verified user.
 * The database stores only the SHA-256 hash of the opaque random token.
 */
export function requireSession({ pool } = {}) {
  if (!pool || typeof pool.query !== 'function') {
    throw new TypeError('A PostgreSQL-compatible pool is required');
  }

  return async function sessionMiddleware(req, res, next) {
    const authorization = (typeof req.get === 'function' ? req.get('authorization') : req.headers?.authorization) || '';
    const match = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(authorization);

    if (!match) {
      return res.status(401).json({
        error: { code: 'AUTHENTICATION_REQUIRED', message: 'Ana buƙatar shiga domin ci gaba.' }
      });
    }

    let tokenHash;
    try {
      tokenHash = hashSessionToken(match[1]);
    } catch {
      return res.status(401).json({
        error: { code: 'AUTHENTICATION_REQUIRED', message: 'Ana buƙatar shiga domin ci gaba.' }
      });
    }

    try {
      const result = await pool.query(
        `SELECT s.user_id
           FROM sessions AS s
           JOIN users AS u ON u.id = s.user_id
          WHERE s.token_hash = $1
            AND s.expires_at > NOW()
            AND s.revoked_at IS NULL
            AND u.status = 'active'
            AND u.phone_verified_at IS NOT NULL
          LIMIT 1`,
        [tokenHash]
      );

      if (result.rowCount !== 1) {
        return res.status(401).json({
          error: { code: 'AUTHENTICATION_REQUIRED', message: 'Ana buƙatar shiga domin ci gaba.' }
        });
      }

      req.auth = Object.freeze({ userId: result.rows[0].user_id, tokenHash });
      return next();
    } catch {
      return res.status(503).json({
        error: { code: 'AUTHENTICATION_UNAVAILABLE', message: 'Ba a samu damar tabbatar da shiga ba yanzu.' }
      });
    }
  };
}
