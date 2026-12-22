import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';

const databaseUrl = process.env.TEST_DATABASE_URL;

test('database migrations create expected schema and are recorded in order', {
  skip: !databaseUrl
}, async () => {
  const pool = new pg.Pool({ connectionString: databaseUrl });
  try {
    const migrations = await pool.query(
      'SELECT version FROM schema_migrations ORDER BY version'
    );
    assert.deepEqual(
      migrations.rows.map((row) => row.version),
      ['001_initial_schema', '002_auth_catalog_audit', '003_wallet_ledger_foundation']
    );

    const tables = await pool.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
        AND table_name = ANY($1::text[])
    `, [[
      'users',
      'sessions',
      'orders',
      'provider_events',
      'audit_events',
      'otp_challenges',
      'service_catalog',
      'order_status_events',
      'ledger_accounts',
      'ledger_transactions',
      'ledger_entries'
    ]]);

    assert.deepEqual(
      tables.rows.map((row) => row.table_name).sort(),
      [
        'audit_events',
        'ledger_accounts',
        'ledger_entries',
        'ledger_transactions',
        'order_status_events',
        'orders',
        'otp_challenges',
        'provider_events',
        'service_catalog',
        'sessions',
        'users'
      ]
    );
  } finally {
    await pool.end();
  }
});
