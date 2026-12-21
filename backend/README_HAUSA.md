# MUSA ADAMU DATA — Backend na farko

Wannan shi ne backend foundation da za a iya tayarwa a local development. Yana amfani da Node.js 22, Express da PostgreSQL.

## Abubuwan da yake yi yanzu
- `GET /api/v1/health/live` — tabbatar da server yana aiki.
- `GET /api/v1/health/ready` — duba haɗin database.
- `GET /api/v1/catalog/networks` — MTN, Airtel, Glo da 9mobile.
- Ya ƙi kunna OTP da oda na gaske har sai an haɗa providers da tsaro.

## Gwaji a kwamfuta mai Node.js 22 da Docker
1. Kwafi `.env.example` zuwa `.env`; kada a saka a Git.
2. Fara PostgreSQL: `docker compose -f compose.yaml up -d db`.
3. A cikin `backend/`, shigar da dependencies: `npm install`.
4. Gudanar da migration daga root repo: `npm run migrate`.
5. Fara API: `npm start`.
6. Gwada: `curl http://localhost:8080/api/v1/health/live`.

## Muhimmin tsaro
- Password na compose na local development ne kawai; a canza shi kafin kowane deployment.
- Kada a buɗe database ga intanet kai tsaye.
- Kada a saka API key ko OTP secret a APK, source code ko GitHub.
- Wannan backend bai karɓi kuɗi ko aika airtime/data ba. OTP da oda suna dawowa da HTTP 503 da gangan.
- Kada a yi deployment ga jama'a kafin HTTPS, secrets manager, auth provider, provider adapter, monitoring, backups da legal/compliance review.
