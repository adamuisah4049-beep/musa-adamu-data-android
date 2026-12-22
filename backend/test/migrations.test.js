import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { randomUUID } from 'node:crypto';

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


test('wallet ledger derives balances and rejects unbalanced or edited entries', {
  skip: !databaseUrl
}, async () => {
  const pool = new pg.Pool({ connectionString: databaseUrl });
  const client = await pool.connect();
  const suffix = randomUUID().replaceAll('-', '');
  try {
    await client.query('BEGIN');
    const phone = `+2348${String(Date.now()).slice(-9)}`;
    const user = await client.query(
      "INSERT INTO users (phone_e164, status, phone_verified_at) VALUES ($1, 'active', NOW()) RETURNING id",
      [phone]
    );
    const wallet = await client.query(
      "INSERT INTO ledger_accounts (account_code, account_type, owner_user_id) VALUES ($1, 'customer_wallet', $2) RETURNING id",
      [`wallet-${suffix}`, user.rows[0].id]
    );
    const clearing = await client.query(
      "INSERT INTO ledger_accounts (account_code, account_type) VALUES ($1, 'provider_clearing') RETURNING id",
      [`clearing-${suffix}`]
    );
    const transaction = await client.query(
      "INSERT INTO ledger_transactions (public_reference, idempotency_key, transaction_type, amount_minor) VALUES ($1, $2, 'deposit', 5000) RETURNING id",
      [`MAD-${suffix}`, `idem-${suffix}`]
    );

    await client.query(
      "INSERT INTO ledger_entries (transaction_id, account_id, side, amount_minor) VALUES ($1, $2, 'debit', 5000), ($1, $3, 'credit', 5000)",
      [transaction.rows[0].id, clearing.rows[0].id, wallet.rows[0].id]
    );
    await client.query(
      "UPDATE ledger_transactions SET status = 'posted', posted_at = NOW() WHERE id = $1",
      [transaction.rows[0].id]
    );

    const balance = await client.query(
      'SELECT balance_minor FROM wallet_account_balances WHERE account_id = $1',
      [wallet.rows[0].id]
    );
    assert.equal(Number(balance.rows[0].balance_minor), 5000);

    await assert.rejects(
      client.query('UPDATE ledger_entries SET amount_minor = 6000 WHERE transaction_id = $1', [transaction.rows[0].id]),
      (error) => error.code === '55000'
    );
    await client.query('ROLLBACK');

    await client.query('BEGIN');
    const badClearing = await client.query(
      "INSERT INTO ledger_accounts (account_code, account_type) VALUES ($1, 'provider_clearing') RETURNING id",
      [`bad-clearing-${suffix}`]
    );
    const badTransaction = await client.query(
      "INSERT INTO ledger_transactions (public_reference, idempotency_key, transaction_type, amount_minor) VALUES ($1, $2, 'deposit', 5000) RETURNING id",
      [`MAD-BAD-${suffix}`, `idem-bad-${suffix}`]
    );
    await client.query(
      "INSERT INTO ledger_entries (transaction_id, account_id, side, amount_minor) VALUES ($1, $2, 'debit', 5000), ($1, $2, 'credit', 4999)",
      [badTransaction.rows[0].id, badClearing.rows[0].id]
    );
    await client.query(
      "UPDATE ledger_transactions SET status = 'posted', posted_at = NOW() WHERE id = $1",
      [badTransaction.rows[0].id]
    );
    await assert.rejects(
      client.query('SET CONSTRAINTS ALL IMMEDIATE'),
      (error) => error.code === '23514'
    );
    await client.query('ROLLBACK');

    await client.query('BEGIN');
    const amountClearing = await client.query(
      "INSERT INTO ledger_accounts (account_code, account_type) VALUES ($1, 'provider_clearing') RETURNING id",
      [`amount-clearing-${suffix}`]
    );
    const wrongAmountTransaction = await client.query(
      "INSERT INTO ledger_transactions (public_reference, idempotency_key, transaction_type, amount_minor) VALUES ($1, $2, 'deposit', 5000) RETURNING id",
      [`MAD-AMOUNT-${suffix}`, `idem-amount-${suffix}`]
    );
    await client.query(
      "INSERT INTO ledger_entries (transaction_id, account_id, side, amount_minor) VALUES ($1, $2, 'debit', 6000), ($1, $2, 'credit', 6000)",
      [wrongAmountTransaction.rows[0].id, amountClearing.rows[0].id]
    );
    await client.query(
      "UPDATE ledger_transactions SET status = 'posted', posted_at = NOW() WHERE id = $1",
      [wrongAmountTransaction.rows[0].id]
    );
    await assert.rejects(
      client.query('SET CONSTRAINTS ALL IMMEDIATE'),
      (error) => error.code === '23514'
    );
    await client.query('ROLLBACK');
  } finally {
    client.release();
    await pool.end();
  }
});
