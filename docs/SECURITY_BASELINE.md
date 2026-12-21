# MUSA ADAMU DATA — Security Baseline

This checklist applies while the app is a prototype and throughout the production transition.

## Non-negotiable controls
- No real money movement or live telecom fulfilment in the demo build.
- No API keys, OTPs, PINs, card details, signing keys, or database passwords in source control or client-side storage.
- The server is authoritative for identity, balances, pricing, order state, and permissions.
- Every state-changing financial or telecom request is authenticated, authorized, validated, rate-limited, and idempotent.
- Wallet postings use an immutable double-entry ledger and atomic database transactions.
- Payment/provider webhooks are signature-verified, replay-protected, and safe to process more than once.
- Sensitive data is minimized in logs; administrative actions are auditable.
- Backups are encrypted and restore-tested.

## Pre-release test cases
- Expired and reused OTP; excessive OTP attempts; account enumeration.
- Unauthorized access to another user's profile, orders, or ledger.
- Duplicate transfer/order submission and repeated webhook delivery.
- Provider timeout after acceptance; delayed success; failure and reversal.
- Concurrent requests that could overspend a balance.
- App reinstall, device change, lost session, and session revocation.
- Backup restoration and audit-log review.

## Prototype warning
The existing browser-local wallet/history simulation is not a financial ledger and must never be used to settle real funds. A successful Android build verifies packaging/build steps only; it does not certify security, backend persistence, payment integration, or telecom fulfilment.
