# MUSA ADAMU DATA — Tsarin Session da Kare API

**Matsayi:** An shirya kayan aikin session da middleware; ba a kunna rajistar backend ko login ba tukuna.

## Yadda yake aiki

1. Bayan OTP provider ya tabbatar da lambar waya, backend zai iya ƙirƙirar session token mai entropy mai ƙarfi.
2. Ana mayar da token ga client sau ɗaya ta HTTPS.
3. Database yana adana SHA-256 hash kawai a `sessions.token_hash`; ba a adana token ɗin asali.
4. Middleware yana duba token hash, lokacin ƙarewa, soke session, da cewa account yana active kuma an tabbatar da wayarsa.
5. Idan database ya kasa, middleware yana hana shiga (fail closed).

## Abubuwan da aka ƙara

- `backend/src/auth/session-token.js`: ƙirƙirar token mai bazuwar bytes 32, hashing da iyakar TTL.
- `backend/src/auth/require-session.js`: Bearer token middleware mai database lookup.
- `backend/test/session-auth.test.js`: gwajin token, malformed header, valid session, revoked/expired/unverified da database outage.

## Muhimman iyakoki

- Wannan ba ya samar da OTP ko tabbatar da waya da kansa.
- Ba a ƙara login/logout routes ba; OTP routes suna nan a kashe.
- Kada a saka raw session token a logs, localStorage ko Git.
- A matakin haɗa client, a yi la'akari da secure storage na Android da tsarin HTTPS; PWA na buƙatar tsari dabam.
- A ƙara CSRF protection idan an zaɓi cookie-based browser sessions.
- A ƙara session revocation/logout endpoint bayan an kammala auth lifecycle da integration tests.

## Gwaje-gwaje kafin haɗawa

Backend CI zai gudanar da syntax checks, PostgreSQL migrations, unit/HTTP/database tests da Docker build. Android APK CI zai tabbatar cewa canjin backend bai karya packaging ba.
