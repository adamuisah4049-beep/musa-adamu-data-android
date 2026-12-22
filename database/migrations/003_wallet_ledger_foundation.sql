-- MUSA ADAMU DATA: double-entry wallet ledger foundation.
-- FOUNDATION ONLY: do not apply to a live customer database until reviewed,
-- approved by the licensed financial partner, and covered by integration tests.
--
-- No provider is connected by this migration. It does not authorize holding funds.
-- Balances are derived from posted ledger entries; never store a mutable balance.

CREATE TABLE ledger_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_code VARCHAR(80) NOT NULL UNIQUE,
    account_type VARCHAR(24) NOT NULL
        CHECK (account_type IN ('customer_wallet', 'provider_clearing', 'platform_fee', 'suspense')),
    owner_user_id UUID REFERENCES users(id),
    currency CHAR(3) NOT NULL DEFAULT 'NGN' CHECK (currency = 'NGN'),
    status VARCHAR(16) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'frozen', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (
        (account_type = 'customer_wallet' AND owner_user_id IS NOT NULL)
        OR
        (account_type <> 'customer_wallet' AND owner_user_id IS NULL)
    )
);
CREATE UNIQUE INDEX ledger_one_wallet_per_user_currency
    ON ledger_accounts(owner_user_id, currency)
    WHERE account_type = 'customer_wallet';
CREATE INDEX ledger_accounts_owner_idx
    ON ledger_accounts(owner_user_id) WHERE owner_user_id IS NOT NULL;

CREATE TABLE ledger_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    public_reference VARCHAR(48) NOT NULL UNIQUE,
    idempotency_key VARCHAR(128) NOT NULL UNIQUE,
    transaction_type VARCHAR(24) NOT NULL
        CHECK (transaction_type IN ('deposit', 'transfer', 'withdrawal', 'airtime', 'data', 'fee', 'refund', 'adjustment')),
    status VARCHAR(16) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'posted', 'failed', 'reversed')),
    amount_minor BIGINT NOT NULL CHECK (amount_minor > 0),
    currency CHAR(3) NOT NULL DEFAULT 'NGN' CHECK (currency = 'NGN'),
    provider_name VARCHAR(64),
    provider_reference VARCHAR(180),
    initiated_by UUID REFERENCES users(id),
    description VARCHAR(240),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    posted_at TIMESTAMPTZ,
    CHECK ((status = 'posted' AND posted_at IS NOT NULL) OR status <> 'posted'),
    UNIQUE (provider_name, provider_reference)
);
CREATE INDEX ledger_transactions_status_created_idx
    ON ledger_transactions(status, created_at DESC);

CREATE TABLE ledger_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES ledger_transactions(id),
    account_id UUID NOT NULL REFERENCES ledger_accounts(id),
    side VARCHAR(6) NOT NULL CHECK (side IN ('debit', 'credit')),
    amount_minor BIGINT NOT NULL CHECK (amount_minor > 0),
    currency CHAR(3) NOT NULL DEFAULT 'NGN' CHECK (currency = 'NGN'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ledger_entries_transaction_idx
    ON ledger_entries(transaction_id);
CREATE INDEX ledger_entries_account_created_idx
    ON ledger_entries(account_id, created_at DESC);

-- Posted transactions must have at least two entries and equal total debits/credits.
-- The deferred constraint allows all entries to be inserted in one DB transaction.
CREATE FUNCTION assert_ledger_transaction_balanced() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    target_id UUID;
    tx_status VARCHAR(16);
    debit_total NUMERIC(24,0);
    credit_total NUMERIC(24,0);
    entry_count BIGINT;
    currency_count BIGINT;
    tx_amount BIGINT;
    tx_currency CHAR(3);
    currencies_match BOOLEAN;
BEGIN
    IF TG_TABLE_NAME = 'ledger_transactions' THEN
        IF TG_OP = 'DELETE' THEN
            target_id := OLD.id;
        ELSE
            target_id := NEW.id;
        END IF;
    ELSE
        IF TG_OP = 'DELETE' THEN
            target_id := OLD.transaction_id;
        ELSE
            target_id := NEW.transaction_id;
        END IF;
    END IF;

    SELECT status INTO tx_status
      FROM ledger_transactions
     WHERE id = target_id;

    IF NOT FOUND OR tx_status <> 'posted' THEN
        RETURN NULL;
    END IF;

    SELECT amount_minor, currency
      INTO tx_amount, tx_currency
      FROM ledger_transactions
     WHERE id = target_id;

    SELECT
        COUNT(*),
        COALESCE(SUM(e.amount_minor) FILTER (WHERE e.side = 'debit'), 0),
        COALESCE(SUM(e.amount_minor) FILTER (WHERE e.side = 'credit'), 0),
        COUNT(DISTINCT e.currency),
        COALESCE(BOOL_AND(e.currency = tx_currency AND a.currency = tx_currency), FALSE)
      INTO entry_count, debit_total, credit_total, currency_count, currencies_match
      FROM ledger_entries e
      JOIN ledger_accounts a ON a.id = e.account_id
     WHERE e.transaction_id = target_id;

    IF entry_count < 2
       OR debit_total <> credit_total
       OR debit_total <> tx_amount
       OR currency_count <> 1
       OR NOT currencies_match THEN
        RAISE EXCEPTION 'Posted ledger transaction % is not balanced', target_id
            USING ERRCODE = '23514';
    END IF;
    RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER ledger_entries_must_balance
AFTER INSERT OR UPDATE OR DELETE ON ledger_entries
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION assert_ledger_transaction_balanced();

CREATE CONSTRAINT TRIGGER posted_ledger_transaction_must_balance
AFTER INSERT OR UPDATE OF status ON ledger_transactions
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION assert_ledger_transaction_balanced();

-- Ledger entries are append-only. Corrections must use a separate reversal
-- transaction; never rewrite historical accounting evidence.
CREATE FUNCTION prevent_ledger_entry_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'Ledger entries are append-only; post a reversal instead'
        USING ERRCODE = '55000';
END;
$$;

CREATE TRIGGER ledger_entries_append_only
BEFORE UPDATE OR DELETE ON ledger_entries
FOR EACH ROW EXECUTE FUNCTION prevent_ledger_entry_mutation();

-- Read-only balance view. A frozen wallet is still visible but cannot be used
-- by transaction services; permissions are enforced in the backend.
CREATE VIEW wallet_account_balances AS
SELECT
    a.id AS account_id,
    a.owner_user_id,
    a.currency,
    a.status,
    COALESCE(SUM(
        CASE WHEN e.side = 'credit' THEN e.amount_minor
             WHEN e.side = 'debit' THEN -e.amount_minor
             ELSE 0 END
    ) FILTER (WHERE t.status = 'posted'), 0)::BIGINT AS balance_minor
FROM ledger_accounts a
LEFT JOIN ledger_entries e ON e.account_id = a.id
LEFT JOIN ledger_transactions t
       ON t.id = e.transaction_id AND t.status = 'posted'
WHERE a.account_type = 'customer_wallet'
GROUP BY a.id, a.owner_user_id, a.currency, a.status;

-- Provider webhooks must be verified and deduplicated by the backend before
-- any transaction is posted. Never expose ledger write access to mobile clients.
