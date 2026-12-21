import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import pg from 'pg';

const { Pool } = pg;
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required to run migrations');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : false
});

const migrationsDirectory = fileURLToPath(
  new URL('../../database/migrations/', import.meta.url)
);

try {
  const filenames = (await readdir(migrationsDirectory))
    .filter((name) => /^\\d+_[a-z0-9_]+\\.sql$/i.test(name))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

  if (filenames.length === 0) {
    throw new Error('No valid SQL migration files were found');
  }

  const client = await pool.connect();
  try {
    for (const filename of filenames) {
      const version = filename.replace(/\\.sql$/i, '');
      const sql = await readFile(join(migrationsDirectory, filename), 'utf8');

      await client.query('BEGIN');
      try {
        // Serialize migration runners; the transaction lock is released on commit.
        await client.query(
          "SELECT pg_advisory_xact_lock(hashtext('musa_adamu_data_migrations'))"
        );
        await client.query(`
          CREATE TABLE IF NOT EXISTS schema_migrations (
            version VARCHAR(120) PRIMARY KEY,
            applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
          )
        `);

        const existing = await client.query(
          'SELECT version FROM schema_migrations WHERE version = $1',
          [version]
        );

        if (existing.rowCount > 0) {
          await client.query('COMMIT');
          console.log(`Migration ${version} already applied; skipping.`);
          continue;
        }

        await client.query(sql);
        await client.query(
          'INSERT INTO schema_migrations (version) VALUES ($1)',
          [version]
        );
        await client.query('COMMIT');
        console.log(`Migration ${version} applied successfully.`);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }
    }
  } finally {
    client.release();
  }
} finally {
  await pool.end();
}
