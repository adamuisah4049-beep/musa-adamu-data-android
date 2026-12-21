# MUSA ADAMU DATA — Production Roadmap

## Current verified baseline
- The Android APK workflow on `main` completed successfully on 2026-12-21 (run #10).
- The workflow extracts `MUSA_ADAMU_DATA_ANDROID_PROJECT_V6_1_ICON_FIXED.zip`, packages its web assets into an Android WebView shell, builds a debug APK, and uploads it as an artifact.
- The current app's wallet and airtime/data flows are a test simulation. A successful APK build does not make these real financial or telecom services.
- Backend foundation CI run #13 passed syntax checks, HTTP/unit tests, and Docker image build on 2026-12-21.
- Versioned migration runner now discovers and applies SQL migrations in order; migration `002_auth_catalog_audit.sql` adds OTP challenge storage, provider catalogue, and append-only order status audit tables. Database migrations still require execution against a real PostgreSQL instance before claiming database integration is verified.

## Production transition — gated stages

### 0. Preserve and make the source maintainable
- Keep the current V6.1 ZIP and the last successful APK artifact as recovery points.
- Extract the web application into tracked source folders in a later, reviewed change; do not delete the ZIP until parity is verified.
- Add automated checks for JavaScript syntax, manifest validity, required assets, duplicate HTML IDs, and Android build output.
- Keep production work on a separate branch until acceptance checks pass.

### 1. Define backend and data contracts
- Select the backend hosting, database, authentication/SMS, payment provider, and airtime/data aggregator before implementing live integrations.
- Use a server-side API and a managed relational database (PostgreSQL is the default candidate); never connect the mobile app directly to privileged database credentials.
- Define versioned API contracts and data ownership for users, devices/sessions, orders, wallet ledger entries, provider transactions, reversals, and audit events.
- Use migrations, backups, restore drills, and a documented retention policy.

### 2. Identity and account security
- Use verified phone-number sign-in with a reputable OTP provider; enforce server-side rate limits, OTP expiry, attempt limits, and abuse monitoring.
- Store passwords only as strong salted hashes if passwords are introduced. Never store PINs, OTPs, card data, or API secrets in app code, localStorage, logs, or the repository.
- Add role-based access, session revocation, device/session management, and audit trails.

### 3. Wallet — ledger first, payments second
- Implement an immutable, double-entry ledger on the server. Never treat a client-side balance as authoritative.
- Require idempotency keys for every money-moving request; enforce atomic transactions and reconciliation.
- Model pending, successful, failed, reversed, and disputed states explicitly.
- Integrate a licensed payment provider only after merchant onboarding, webhook signature verification, settlement/reconciliation design, and applicable compliance review.
- Do not enable real deposits, withdrawals, or transfers until end-to-end sandbox tests and operational controls pass.

### 4. Airtime and data
- Integrate one authorized aggregator first, behind a server-side adapter. Keep provider credentials server-side.
- Validate network, product, amount, phone number, price, and availability on the server.
- Use idempotent order creation, provider reference tracking, signed webhook verification, timeout handling, status polling, refunds/reversals, and daily reconciliation.
- Keep the existing simulation clearly labelled as demo until the live provider is certified.

### 5. Privacy, reliability, and release
- Use HTTPS/TLS, encrypted secrets, least-privilege access, secure backups, monitoring, alerting, and incident procedures.
- Minimize personal data, document consent and privacy notices, and obtain Nigerian legal/compliance review for payment and telecom operations.
- Test restore, duplicate requests, network loss, provider timeouts, webhook replay, fraud limits, and concurrent transactions.
- Release only after security review, provider approval, user acceptance testing, and signed production build verification.

## Release gates
No production release unless all are true:
1. Backend and database deployed with tested backups and restore.
2. Authentication and authorization tested server-side.
3. Wallet ledger and payment reconciliation pass independent tests.
4. Airtime/data provider sandbox and reversal flows pass.
5. Security, privacy, legal/compliance, and operational reviews are signed off.
6. Production APK is built from reviewed source, versioned, signed, and smoke-tested.

## Decisions still required before live integrations
The technical work can prepare adapters and contracts, but live services must not be guessed. The selected hosting/database, OTP provider, payment provider, and airtime/data aggregator must be confirmed and onboarded before secrets or live transactions are configured.
