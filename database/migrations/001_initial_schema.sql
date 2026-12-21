-- MUSA ADAMU DATA: initial PostgreSQL schema draft
-- This migration is a foundation only. Review before applying to any hosted database.
-- No wallet balances, deposits, withdrawals, or live provider credentials are stored here.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_e164 VARCHAR(16) NOT NULL UNIQUE,
    display_name VARCHAR(120),
    status VARCHAR(16) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'active', 'suspended')),
    phone_verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (phone_e164 ~ '^\+[1-9][0-9]{7,14}$')
);

CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (expires_at > created_at)
);
CREATE INDEX sessions_user_active_idx
    ON sessions(user_id, expires_at) WHERE revoked_at IS NULL;

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    idempotency_key VARCHAR(128) NOT NULL,
    service_type VARCHAR(12) NOT NULL CHECK (service_type IN ('airtime', 'data')),
    network VARCHAR(12) NOT NULL CHECK (network IN ('mtn', 'airtel', 'glo', '9mobile')),
    recipient_phone VARCHAR(16) NOT NULL,
    product_code VARCHAR(128) NOT NULL,
    amount_minor BIGINT NOT NULL CHECK (amount_minor > 0),
    currency CHAR(3) NOT NULL DEFAULT 'NGN' CHECK (currency = 'NGN'),
    status VARCHAR(16) NOT NULL DEFAULT 'created'
        CHECK (status IN ('created', 'pending', 'successful', 'failed', 'reversed', 'review')),
    provider_name VARCHAR(64),
    provider_reference VARCHAR(160),
    failure_code VARCHAR(80),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, idempotency_key),
    UNIQUE (provider_name, provider_reference),
    CHECK (recipient_phone ~ '^\+[1-9][0-9]{7,14}$')
);
CREATE INDEX orders_user_created_idx ON orders(user_id, created_at DESC);
CREATE INDEX orders_status_created_idx ON orders(status, created_at);

CREATE TABLE provider_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_name VARCHAR(64) NOT NULL,
    provider_event_id VARCHAR(180) NOT NULL,
    order_id UUID REFERENCES orders(id),
    signature_valid BOOLEAN NOT NULL,
    redacted_payload JSONB,
    received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    processed_at TIMESTAMPTZ,
    UNIQUE (provider_name, provider_event_id)
);
CREATE INDEX provider_events_order_idx ON provider_events(order_id, received_at);

CREATE TABLE audit_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    target_type VARCHAR(80) NOT NULL,
    target_id VARCHAR(180),
    metadata_redacted JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX audit_events_created_idx ON audit_events(created_at DESC);
CREATE INDEX audit_events_actor_idx ON audit_events(actor_user_id, created_at DESC);

-- Intentionally absent:
-- * wallet balance or mutable customer balance
-- * deposits, withdrawals, transfers, payment card data
-- * provider API keys, OTP values, raw session tokens
-- Add a double-entry ledger only after the legal/compliance gate is approved.
