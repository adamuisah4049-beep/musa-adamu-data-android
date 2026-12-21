import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required to run migrations');
}
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : false
});

try {
  const migrationUrl = new URL('../../database/migrations/001_initial_schema.sql', import.meta.url);
  const sql = await readFile(fileURLToPath(migrationUrl), 'utf8');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Serialize migration runners and record applied versions so redeploys
    // do not attempt to recreate already-existing tables.
    await client.query("SELECT pg_advisory_xact_lock(hashtext('musa_adamu_data_migrations'))");
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(120) PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    const version = '001_initial_schema';
    const existing = await client.query(
      'SELECT version FROM schema_migrations WHERE version = $1',
      [version]
    );
    if (existing.rowCount > 0) {
      console.log(`Migration ${version} already applied; skipping.`);
    } else {
      await client.query(sql);
      await client.query(
        'INSERT INTO schema_migrations (version) VALUES ($1)',
        [version]
      );
      console.log(`Migration ${version} applied successfully.`);
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
} finally {
  await pool.end();
}
