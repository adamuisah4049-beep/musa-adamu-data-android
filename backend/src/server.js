import { createServer } from 'node:http';
import pg from 'pg';
import { createApp } from './app.js';

const { Pool } = pg;
const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || '0.0.0.0';
const databaseUrl = process.env.DATABASE_URL;
const trustProxySetting = (process.env.TRUST_PROXY || 'false').trim().toLowerCase();
let trustProxy = false;
if (trustProxySetting !== '' && trustProxySetting !== 'false') {
  if (!/^[1-3]$/.test(trustProxySetting)) {
    throw new Error('TRUST_PROXY must be false or a hop count from 1 to 3');
  }
  trustProxy = Number(trustProxySetting);
}

const corsOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port');
}

let pool = null;
if (databaseUrl) {
  pool = new Pool({
    connectionString: databaseUrl,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : false,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000
  });
  pool.on('error', (error) => {
    console.error('Unexpected idle PostgreSQL client error:', error.message);
  });
}

const app = createApp({ pool, corsOrigins, trustProxy });
const server = createServer(app);

server.listen(port, host, () => {
  console.log(`MUSA DATA API listening on ${host}:${port}`);
});

async function shutdown(signal) {
  console.log(`Received ${signal}; shutting down`);
  server.close(async () => {
    if (pool) await pool.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
