-- MUSA ADAMU DATA: authentication challenges and provider catalogue foundation
-- OTP delivery remains disabled until an approved provider adapter is configured.
-- OTP values are never stored; only a server-keyed digest is stored by the future auth service.

CREATE TABLE otp_challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_e164 VARCHAR(16) NOT NULL
        CHECK (phone_e164 ~ '^\\+[1-9][0-9]{7,14}$'),
    code_digest BYTEA NOT NULL,
    purpose VARCHAR(20) NOT NULL DEFAULT 'sign_in'
        CHECK (purpose IN ('sign_in', 'account_recovery', 'phone_change')),
    attempts SMALLINT NOT NULL DEFAULT 0 CHECK (attempts >= 0 AND attempts <= 10),
    max_attempts SMALLINT NOT NULL DEFAULT 5 CHECK (max_attempts BETWEEN 1 AND 10),
    expires_at TIMESTAMPTZ NOT NULL,
    consumed_at TIMESTAMPTZ,
    delivery_reference VARCHAR(160),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (expires_at > created_at),
    CHECK (attempts <= max_attempts)
);
CREATE INDEX otp_challenges_phone_created_idx
    ON otp_challenges(phone_e164, created_at DESC);
CREATE INDEX otp_challenges_active_expiry_idx
    ON otp_challenges(expires_at)
    WHERE consumed_at IS NULL;

-- Provider-sourced catalogue only. Customer-facing prices must be computed
-- and validated on the server; a client must never set its own payable amount.
CREATE TABLE service_catalog (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_name VARCHAR(64) NOT NULL,
    provider_product_code VARCHAR(128) NOT NULL,
    service_type VARCHAR(12) NOT NULL CHECK (service_type IN ('airtime', 'data')),
    network VARCHAR(12) NOT NULL CHECK (network IN ('mtn', 'airtel', 'glo', '9mobile')),
    display_name VARCHAR(160) NOT NULL,
    amount_minor BIGINT CHECK (amount_minor IS NULL OR amount_minor > 0),
    provider_cost_minor BIGINT CHECK (provider_cost_minor IS NULL OR provider_cost_minor > 0),
    data_allowance VARCHAR(80),
    validity_label VARCHAR(80),
    active BOOLEAN NOT NULL DEFAULT true,
    source_updated_at TIMESTAMPTZ,
    synced_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (provider_name, provider_product_code)
);
CREATE INDEX service_catalog_active_network_idx
    ON service_catalog(network, service_type, active);

-- Append-only order status history for audit and support investigations.
CREATE TABLE order_status_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id),
    event_key VARCHAR(180) NOT NULL,
    from_status VARCHAR(16),
    to_status VARCHAR(16) NOT NULL
        CHECK (to_status IN ('created', 'pending', 'successful', 'failed', 'reversed', 'review')),
    source VARCHAR(24) NOT NULL
        CHECK (source IN ('api', 'provider', 'admin', 'reconciliation', 'system')),
    reason_code VARCHAR(80),
    metadata_redacted JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (order_id, event_key)
);
CREATE INDEX order_status_events_order_created_idx
    ON order_status_events(order_id, created_at);
