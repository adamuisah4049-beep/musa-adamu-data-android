# Customer Readiness Checklist — MUSA ADAMU DATA

This checklist defines the evidence required before inviting real customers to use the service. A successful Android build or a passing demo test is not evidence that live payments or data delivery work.

## Current verified baseline

- The repository contains the V6.1 project ZIP and an Android build workflow.
- The latest recorded GitHub Actions build completed successfully and produced a debug APK artifact.
- The existing app has been used for demo registration, simulated wallet, simulated airtime/data purchase, and local transaction history tests.
- The demo wallet and telco purchase flows must be treated as simulations until a real backend and provider integrations are implemented and independently tested.

## Gate 1 — Preserve and inspect the current app

- [ ] Keep the V6.1 ZIP unchanged as a recovery copy.
- [ ] Extract and inspect every source file; record the package structure and hashes.
- [ ] Run JavaScript syntax, manifest JSON, HTML structure, asset-reference, and service-worker checks.
- [ ] Confirm the Android package includes all required assets and opens without a blank screen.
- [ ] Test install, update, back navigation, app restart, offline behavior, and data persistence on supported Android devices.
- [ ] Record defects and fix them without removing working features.

## Gate 2 — Real backend and identity

- [ ] Select and provision a production backend and managed database.
- [ ] Implement server-side registration, login, session expiry, password recovery, and verified phone ownership where required.
- [ ] Validate all input on the server; apply rate limits and abuse protection.
- [ ] Keep credentials, signing keys, provider secrets, and database credentials out of the Android app and Git repository.
- [ ] Add audit logs, monitoring, backups, restore tests, and a documented incident process.

## Gate 3 — Wallet and payment integrity

- [ ] Implement a server-authoritative, immutable double-entry ledger.
- [ ] Define balance, pending, failed, reversed, and completed states.
- [ ] Add idempotency and concurrency controls to prevent duplicate debits or credits.
- [ ] Integrate a properly onboarded payment provider in sandbox first.
- [ ] Verify payment webhooks cryptographically and reconcile provider statements.
- [ ] Test failures, retries, timeouts, duplicate callbacks, reversals, refunds, and reconciliation.
- [ ] Complete applicable Nigerian legal, regulatory, tax, privacy, and consumer-protection reviews before live funds are accepted.

## Gate 4 — Airtime and data delivery

- [ ] Select and onboard a legitimate airtime/data aggregator or direct telco partner.
- [ ] Obtain current API documentation and sandbox credentials through the provider's official channel.
- [ ] Implement server-side purchase requests, provider reference tracking, idempotency, status polling/webhooks, and reconciliation.
- [ ] Test successful delivery, delayed delivery, failed delivery, duplicate requests, reversals, and customer support escalation.
- [ ] Display only provider-confirmed transaction states; never mark a purchase successful based only on a client-side response.

## Gate 5 — Security, support, and customer experience

- [ ] Complete threat modelling and independent security review.
- [ ] Protect personal data in transit and at rest; define retention and deletion processes.
- [ ] Add clear fees, terms, privacy notice, refund policy, support contacts, and complaint handling.
- [ ] Test accessibility, Hausa/English wording, low-bandwidth behavior, and common Android screen sizes.
- [ ] Prepare customer support procedures and operational monitoring.

## Gate 6 — Release approval

- [ ] All critical and high-severity defects are closed.
- [ ] End-to-end sandbox tests pass and evidence is retained.
- [ ] Production credentials are stored in a managed secret store and have least-privilege access.
- [ ] Backup restoration, monitoring alerts, and rollback procedures are tested.
- [ ] A signed release build is produced, verified, and distributed through an approved channel.
- [ ] Explicit release approval is obtained from the project owner.

## Customer invitation rule

Do not invite customers to deposit, transfer, or pay real money until Gates 1–5 are complete and the relevant legal/provider approvals are confirmed. Until then, label the app and all transactions clearly as a test/demo environment.
