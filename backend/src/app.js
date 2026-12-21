import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { requireSession } from './auth/require-session.js';

const NETWORKS = Object.freeze([
  { code: 'mtn', name: 'MTN' },
  { code: 'airtel', name: 'Airtel' },
  { code: 'glo', name: 'Glo' },
  { code: '9mobile', name: '9mobile' }
]);

export function createApp({ pool = null, corsOrigins = [], trustProxy = false } = {}) {
  const app = express();
  const allowedOrigins = new Set(corsOrigins);
  app.disable('x-powered-by');
  // Only trust a deployment-configured proxy hop count. Never enable blanket trust.
  app.set('trust proxy', trustProxy);
  app.use(helmet());

  // Native Android requests commonly have no Origin header. Browser origins
  // must be explicitly allow-listed; never reflect arbitrary Origin values.
  app.use((req, res, next) => {
    const origin = req.get('origin');
    if (!origin) return next();
    if (!allowedOrigins.has(origin)) {
      return res.status(403).json({
        error: { code: 'ORIGIN_NOT_ALLOWED', message: 'Ba a amince da wannan adireshin yanar gizo ba.' }
      });
    }
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Idempotency-Key');
    res.setHeader('Access-Control-Max-Age', '600');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    return next();
  });

  // API responses may contain account or order information once those routes
  // are enabled. Prevent browsers and shared proxies from caching them.
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.use(express.json({ limit: '16kb', strict: true }));

  const apiLimiter = rateLimit({
    windowMs: 60_000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false
  });
  app.use('/api', apiLimiter);

  // OTP routes get stricter IP-based limits before any provider is enabled.
  // Do not key by raw phone number: that would expose personal data in limiter
  // storage and can create account-enumeration side channels.
  const otpRequestLimiter = rateLimit({
    windowMs: 15 * 60_000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      error: { code: 'OTP_REQUEST_RATE_LIMITED', message: 'An yi buƙatun OTP da yawa. A jira kafin a sake gwadawa.' }
    }
  });
  const otpVerifyLimiter = rateLimit({
    windowMs: 15 * 60_000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      error: { code: 'OTP_VERIFY_RATE_LIMITED', message: 'An yi yunƙurin tabbatarwa da yawa. A jira kafin a sake gwadawa.' }
    }
  });

  app.get('/api/v1/health/live', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'musa-adamu-data-api' });
  });

  app.get('/api/v1/health/ready', async (_req, res) => {
    if (!pool) {
      return res.status(503).json({ status: 'not_ready', reason: 'database_not_configured' });
    }
    try {
      await pool.query('SELECT 1');
      return res.status(200).json({ status: 'ready', database: 'connected' });
    } catch {
      return res.status(503).json({ status: 'not_ready', reason: 'database_unavailable' });
    }
  });

  app.get('/api/v1/catalog/networks', (_req, res) => {
    res.json({ networks: NETWORKS });
  });

  app.get('/api/v1/catalog/products', (_req, res) => {
    res.status(503).json({
      error: {
        code: 'CATALOG_NOT_CONFIGURED',
        message: 'Ana shirya haɗin mai samar da data. Ba a kunna saye na gaske ba.'
      }
    });
  });

  app.post('/api/v1/auth/logout', (req, res, next) => {
    if (!pool) {
      return res.status(503).json({ error: { code: 'AUTHENTICATION_UNAVAILABLE', message: 'Ba a samu damar fita daga account ba yanzu.' } });
    }
    return requireSession({ pool })(req, res, async (error) => {
      if (error) return next(error);
      try {
        await pool.query(
          'UPDATE sessions SET revoked_at = NOW() WHERE token_hash = $1 AND revoked_at IS NULL',
          [req.auth.tokenHash]
        );
        return res.status(200).json({ status: 'signed_out' });
      } catch {
        return res.status(503).json({ error: { code: 'AUTHENTICATION_UNAVAILABLE', message: 'Ba a samu damar fita daga account ba yanzu.' } });
      }
    });
  });

  app.post('/api/v1/auth/otp/request', otpRequestLimiter, (_req, res) => {
    res.status(503).json({
      error: {
        code: 'AUTH_PROVIDER_NOT_CONFIGURED',
        message: 'Ba a haɗa kamfanin OTP ba tukuna.'
      }
    });
  });

  app.post('/api/v1/auth/otp/verify', otpVerifyLimiter, (_req, res) => {
    res.status(503).json({
      error: {
        code: 'AUTH_PROVIDER_NOT_CONFIGURED',
        message: 'Ba a kunna tabbatar da OTP ba tukuna.'
      }
    });
  });

  app.post('/api/v1/orders', (_req, res) => {
    res.status(503).json({
      error: {
        code: 'ORDERING_NOT_ENABLED',
        message: 'Ba a kunna sayen data ko airtime na gaske ba tukuna.'
      }
    });
  });

  // Keep API errors predictable for Android clients; never expose Express'
  // default HTML error page or internal route details.
  app.use('/api', (_req, res) => {
    res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'Ba a samu wannan hanyar API ba.' }
    });
  });

  app.use((err, _req, res, _next) => {
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'JSON ɗin da aka aika bai inganta ba.' } });
    }
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'Bayanan sun yi yawa.' } });
    }
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An samu kuskuren uwar garke.' } });
  });

  return app;
}
