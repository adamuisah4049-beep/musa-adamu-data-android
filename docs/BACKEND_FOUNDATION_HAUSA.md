# MUSA ADAMU DATA — Tsarin Farko na Backend da Database

**Matsayi:** Tsarin fasaha ne na farko; ba a haɗa live payment ko telco ba.

## 1. Manufar mataki

A mayar da MUSA DATA daga app mai adana bayanai a waya zuwa tsarin intanet inda backend ne ke kula da asusu, odar data/airtime, farashi, matsayin ciniki da tarihin audit. V6.1 zai ci gaba da zama recovery baseline har sai an tabbatar da sabon tsarin ya yi daidai.

## 2. Shawarar gine-gine

- **Client:** Android app da web/PWA suna amfani da API iri ɗaya.
- **Backend:** REST API mai version, misali `/api/v1`, tare da validation a server.
- **Database:** PostgreSQL; duk canje-canjen schema su bi migrations.
- **Authentication:** verified phone sign-in/OTP daga provider da za a tantance; server-side sessions, expiry da revocation.
- **Provider adapters:** interface dabam ga VTU da payment providers; kada client ya kira provider kai tsaye.
- **Operations:** structured logs ba tare da sirri ba, health checks, alerts, backups da restore drills.

Ba a zaɓi hosting ko OTP provider ba tukuna. Kada a ɗauki wannan takarda a matsayin cewa an riga an buɗe account ko an yi deployment.

## 3. Tsarin farko na bayanai

### users
- `id` UUID primary key
- `phone_e164` unique, verified phone number
- `display_name` optional
- `status` active / suspended / pending
- `created_at`, `updated_at`

### sessions
- `id` UUID
- `user_id` foreign key
- `token_hash` only; never store raw session token
- `expires_at`, `revoked_at`, `created_at`

### orders
- `id` UUID
- `user_id` foreign key
- `idempotency_key` unique per user
- `service_type` airtime / data
- `network` mtn / airtel / glo / 9mobile
- `recipient_phone`
- `product_code` provider-neutral identifier
- `amount_minor` integer in kobo
- `currency` NGN
- `status` created / pending / successful / failed / reversed / review
- `provider_reference` nullable, unique when present
- `created_at`, `updated_at`

### provider_events
- `id` UUID
- `provider`, `provider_event_id` unique pair
- `order_id` nullable foreign key
- `signature_valid` boolean
- `received_at`, `processed_at`
- store only the minimum redacted payload needed for audit; never store secrets or full payment-card data.

### audit_events
- `id` UUID
- `actor_user_id` nullable
- `action`, `target_type`, `target_id`
- `metadata_redacted` JSONB
- `created_at`

### wallet ledger (gated, not enabled in first pilot)
If a customer stored-value wallet is later approved by legal/compliance review, introduce immutable double-entry ledger tables and reconciliation controls in a separate migration. Do not infer spendable balance from client state or enable deposits/withdrawals before approval.

## 4. API contract — initial outline

- `GET /api/v1/health` — service health, no personal data.
- `POST /api/v1/auth/otp/request` — request OTP; rate-limited.
- `POST /api/v1/auth/otp/verify` — verify OTP and issue session.
- `POST /api/v1/auth/logout` — revoke current session.
- `GET /api/v1/me` — authenticated profile.
- `GET /api/v1/catalog/networks` — available networks.
- `GET /api/v1/catalog/products?network=...` — current products from server cache/provider.
- `POST /api/v1/orders` — create idempotent airtime/data order; server validates price, product and recipient.
- `GET /api/v1/orders/:id` — owner-only order status.
- `POST /api/v1/webhooks/:provider` — verify signature, reject replay, enqueue safe processing.

All state-changing routes require authentication where appropriate, strict schema validation, rate limiting, idempotency, audit logging and safe error messages. Provider callbacks must be verified server-side. A client request alone must never mark an order successful.

## 5. Transaction lifecycle

1. Client requests an order with an idempotency key.
2. Backend validates the user, network, product, recipient and server-side price.
3. Backend creates an order in `created` then `pending` state.
4. Provider adapter submits one request and records provider reference.
5. Backend verifies signed callback or queries provider status.
6. Backend transitions order atomically to successful, failed, reversed or review.
7. Reconciliation checks backend orders against provider records.
8. Duplicate callbacks and retries do not create duplicate fulfilment.

## 6. Security and privacy requirements

- TLS only; secrets in managed server secret storage.
- No provider keys, OTPs, PINs, passwords, database credentials or raw session tokens in APK, browser storage, logs or Git.
- OTP expiry, attempt caps, rate limits and abuse detection.
- Passwords, if later introduced, use a modern salted password hash.
- Enforce object-level authorization so users can access only their own profile and orders.
- Validate and normalize Nigerian phone numbers server-side.
- Redact personal data from logs; define retention and deletion processes.
- Encrypt backups and test restore.
- Admin access uses roles, MFA where available, and auditable actions.

## 7. Test gates before sandbox pilot

- Unit tests for validation, state transitions and idempotency.
- Integration tests for PostgreSQL transactions and rollback.
- Authentication: invalid, expired, reused OTP and excessive attempts.
- Authorization: user A cannot read user B's order.
- Provider simulation: success, failure, pending, timeout, delayed callback and reversal.
- Webhook: bad signature, duplicate event, replay and out-of-order event.
- Concurrent duplicate order submissions must not cause double fulfilment.
- Backup restore and secret-rotation rehearsal.

## 8. Decisions needed before live integration

1. Hosting and domain owned by the business.
2. OTP provider and message cost/coverage.
3. VTU aggregator sandbox onboarding and legal entity checks.
4. Hosted payment provider onboarding and settlement terms.
5. Whether the first product is VTU-only (recommended) or includes a regulated stored-value wallet.
6. Business registration, privacy notice, terms, refund/complaints process and Nigerian legal/compliance review.

## 9. Current status

- This document defines the proposed foundation only.
- No backend has been deployed.
- No database or provider account has been created.
- No live credentials, customer funds or live telecom transactions are involved.
- Production release remains blocked until all release gates in `PRODUCTION_ROADMAP.md` pass.
