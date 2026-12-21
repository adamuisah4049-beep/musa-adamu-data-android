# MUSA ADAMU DATA — Product Feature Blueprint

Status: Research and product-planning document. This is not a claim that any live payment, wallet, telco, or regulatory integration exists.

## Product promise

A simple, trustworthy Hausa/English customer and business workspace for airtime/data purchases and related digital services. The interface should be welcoming, transparent about prices and transaction states, accessible on affordable Android phones, and reliable on weak mobile networks.

## 1. Customer-facing application

### A. Welcome, language, and onboarding
- Hausa and English language selection, changeable later.
- Short explanation of what the app does and which services are available.
- Clear demo/live environment indicator; never mix demo balances with real funds.
- Accessible text, readable contrast, clear icons, and low-data screens.

### B. Account and profile
- Registration and sign-in with verified contact details.
- Secure session management, sign-out from all devices, account recovery.
- Profile details, language, notification preferences, and privacy controls.
- Collect only information necessary for the selected service.
- Do not request BVN/NIN or other sensitive identity data unless a verified legal/provider requirement makes it necessary; explain the reason and protect it.

### C. Home dashboard
- Clear shortcuts: Buy Airtime, Buy Data, Transactions, Help, Profile.
- Show service availability and maintenance notices.
- Show wallet/balance only if a lawful, properly integrated wallet product exists.
- Avoid promotional clutter and misleading “instant” promises.

### D. Airtime purchase
- Network selection: MTN, Airtel, Glo, 9mobile (subject to provider availability).
- Recipient phone number, amount, clear fee/total, review screen, confirmation.
- Mask recipient number in history and receipts where appropriate.
- Show pending/success/failed/reversed states based on server/provider confirmation.

### E. Data purchase
- Network and plan selection from provider-supplied current catalogue.
- Display data size, validity, price, and important plan conditions.
- Confirm recipient number and selected plan before payment.
- Refresh catalogue safely; handle unavailable/changed plans.
- Do not claim delivery until confirmed by provider status or reconciliation.

### F. Transactions and receipts
- Search/filter by date, service, status, and reference.
- Detailed receipt with amount, fee, masked destination, timestamp, reference, and status.
- Copy/share receipt without exposing unnecessary personal data.
- Clear explanation for pending, failed, reversed, and refunded transactions.
- A transaction must not disappear merely because the app is reinstalled or local storage is cleared; production history comes from the server.

### G. Help and complaints
- In-app FAQ in Hausa and English.
- Contact support channels and published support hours.
- Complaint ticket with category, transaction reference, description, attachments where needed, status, and updates.
- Clear expected response time and escalation route.
- Refund/reversal instructions and evidence requirements.

### H. Notifications
- In-app notifications for receipts, status changes, account security, and service notices.
- Optional SMS/email/push only with appropriate consent and provider setup.
- Never put passwords, OTPs, full payment credentials, or sensitive data in notifications.

## 2. Business and operations workspace

### A. Admin portal
- Role-based access: owner, support, finance, operations, auditor.
- Least privilege; sensitive actions require stronger authentication and audit trail.
- Customer lookup with privacy controls; no unrestricted browsing of customer secrets.

### B. Service catalogue and pricing
- Manage enabled networks/plans, provider product codes, price, margin, and availability.
- Effective dates and change history for prices.
- Preview the final customer price before publishing.
- Maker-checker approval for material pricing and configuration changes.

### C. Transaction operations
- Search by internal reference/provider reference/customer reference.
- Reconcile app orders, provider responses, payment records, and settlement statements.
- Safe retry only when idempotency and provider status checks prove it cannot double-charge.
- Exception queue for pending, unknown, duplicate, and disputed transactions.

### D. Customer support
- Ticket assignment, priority, status, internal notes, response templates, and resolution evidence.
- Complaint trends and service-quality dashboard.
- Escalation for unresolved payment or delivery cases.

### E. Reporting
- Daily transaction count and value by service/network/status.
- Success rate, failure rate, pending age, reversal/refund totals.
- Provider availability and response latency.
- Revenue/commission only after actual provider settlement and accounting reconciliation.
- Export with access controls and personal-data minimisation.

## 3. Backend and financial integrity

- Server API is authoritative; the Android client is never trusted to set balances, prices, transaction status, or permissions.
- Managed database with migrations, backups, and tested restoration.
- Immutable double-entry ledger if a stored-value wallet is legally and commercially approved.
- Separate customer funds, company revenue, provider prefunding, fees, and reversals in accounting records.
- Idempotency keys, unique transaction references, concurrency control, and replay protection.
- Signed webhook verification, timestamp/replay checks, provider status polling, and reconciliation.
- Secrets stored in managed server-side secret storage, never in app assets, JavaScript, Git, or APK.
- Monitoring, alerts, rate limits, fraud signals, incident response, and audit logs.

## 4. Security, privacy, and customer trust

- Privacy notice before personal-data collection: identity/contact, purpose, lawful basis, recipients, retention, rights, and complaint route.
- Data minimisation, retention/deletion schedule, access control, encryption in transit and at rest.
- Assess high-risk processing and conduct a data protection impact assessment where required.
- Secure password/session handling, account recovery, rate limiting, and suspicious-login alerts.
- Independent security review and penetration testing before launch.
- Clear fees, terms, refund policy, complaint process, service status, and no misleading claims.

## 5. Possible later services — not launch requirements

Only consider after the core service is reliable and customer demand is demonstrated:
- Electricity token/bill payments.
- Cable TV subscriptions.
- Exam PINs and other approved digital products.
- Bulk airtime/data for registered businesses.
- Agent/reseller workspace with controlled permissions and settlement.
- Business analytics and downloadable statements.

Each new service requires provider due diligence, sandbox tests, commercial review, customer-support readiness, and legal/compliance checks.

## 6. Recommended delivery phases

### Phase 0 — Preserve and verify
Inspect the V6.1 ZIP and all files; keep an unchanged backup; run automated checks; document current behavior and defects.

### Phase 1 — Customer experience foundation
Improve navigation, language, accessibility, product catalogue presentation, transaction states, receipts, help, and privacy/terms screens. Keep demo mode clearly labelled.

### Phase 2 — Backend and account security
Build API, database, authentication, server-side transaction records, audit logs, monitoring, and backups. Do not activate real money.

### Phase 3 — Airtime/data provider integration
Evaluate providers using documented service coverage, sandbox quality, status query, webhook security, reconciliation, support, uptime, pricing, and contract terms. Integrate one provider first, then test all networks and failure scenarios.

### Phase 4 — Payment integration
Select a properly authorised payment provider for the intended business model. Use hosted/secure payment flows; verify callbacks and reconcile settlements. Do not build a stored-value wallet or hold customer funds until the legal model and required licences/partners are confirmed.

### Phase 5 — Controlled pilot
Internal testing, then a small invited pilot with low transaction limits and close monitoring after all approvals. Publish support contacts and refund/complaint procedures.

### Phase 6 — Public release
Only after security review, operational readiness, provider approval, applicable Nigerian regulatory review, signed release build, rollback plan, and explicit owner approval.

## 7. Provider evaluation checklist

For each payment or VTU provider, compare:
- Legal entity, relevant authorisation/partner status, contract, and references.
- Exact services/networks/plans supported.
- Sandbox availability and quality of documentation.
- API authentication, key rotation, webhook signatures, idempotency, and status query.
- Handling of pending/unknown/failed transactions and reversals.
- Settlement/reconciliation reports, prefunding rules, fees, and commission terms.
- Uptime history, support response, incident communications, and escalation.
- Data handling, retention, subprocessors, and security commitments.

## Launch rule

The app must never invite customers to deposit or spend real money while the product is still a simulation or while payment, delivery, reconciliation, support, and required approvals remain unverified.
