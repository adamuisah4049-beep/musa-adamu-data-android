import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';

const NETWORKS = Object.freeze([
  { code: 'mtn', name: 'MTN' },
  { code: 'airtel', name: 'Airtel' },
  { code: 'glo', name: 'Glo' },
  { code: '9mobile', name: '9mobile' }
]);

export function createApp({ pool = null } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(express.json({ limit: '16kb', strict: true }));

  const apiLimiter = rateLimit({
    windowMs: 60_000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false
  });
  app.use('/api', apiLimiter);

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

  app.post('/api/v1/auth/otp/request', (_req, res) => {
    res.status(503).json({
      error: {
        code: 'AUTH_PROVIDER_NOT_CONFIGURED',
        message: 'Ba a haɗa kamfanin OTP ba tukuna.'
      }
    });
  });

  app.post('/api/v1/auth/otp/verify', (_req, res) => {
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
