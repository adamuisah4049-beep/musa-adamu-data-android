# MUSA ADAMU DATA — Backend na farko

Wannan shi ne backend foundation da za a iya tayarwa a local development. Yana amfani da Node.js 22, Express da PostgreSQL.

## Abubuwan da yake yi yanzu
- `GET /api/v1/health/live` — tabbatar da server yana aiki.
- `GET /api/v1/health/ready` — duba haɗin database.
- `GET /api/v1/catalog/networks` — MTN, Airtel, Glo da 9mobile.
- An ƙi kunna OTP da oda na gaske har sai an haɗa providers da tsaro.
- Browser origins ana yarda da su ne kawai idan an saka su a `CORS_ORIGIN`; Android requests marasa Origin header suna iya ci gaba.

## Gwaji ta Docker (daga babban folder na repository)
1. Fara PostgreSQL: `docker compose -f backend/compose.yaml up -d db`.
2. Gina image ɗin backend: `docker compose -f backend/compose.yaml build api`.
3. Jira database ya shirya, sannan gudanar da migration: `docker compose -f backend/compose.yaml run --rm api npm run migrate`.
4. Fara API: `docker compose -f backend/compose.yaml up -d api`.
5. Gwada: `curl http://127.0.0.1:8080/api/v1/health/live`.
6. Duba readiness: `curl -i http://127.0.0.1:8080/api/v1/health/ready`.

## Gwaji kai tsaye da Node.js 22
1. Shiga `backend/`, sannan kwafi `.env.example` zuwa `.env`; kada a saka `.env` a Git.
2. Fara PostgreSQL bisa bayanan local development.
3. Gudanar da `npm install`, sannan `npm run migrate`.
4. Fara API da `npm start`.

## CORS
Saita `CORS_ORIGIN` a matsayin jerin browser origins da aka amince da su, a raba su da waƙafi, misali `https://app.example,https://admin.example`. Kada a saka `*` ko origins da ba a tantance ba. Bar shi babu komai idan babu browser client da aka tanada tukuna.

## Muhimmin tsaro
- Password na Compose na local development ne kawai; kada a yi amfani da shi a deployment.
- Kada a buɗe database ga intanet kai tsaye.
- Kada a saka API key ko OTP secret a APK, source code ko GitHub.
- Migration runner yana amfani da version table da PostgreSQL advisory lock domin guje wa sake aiwatar da migration ɗaya sau biyu.
- API gaba ɗaya yana da iyakar buƙatu 60 a minti ɗaya ga IP; OTP request yana da iyakar 5 a minti 15, OTP verify kuma 10 a minti 15. Waɗannan ƙuntatawa suna amfani da IP, ba lambar waya ba.
- Rate limiting na yanzu yana cikin memory na process guda; production mai instance da yawa zai buƙaci shared rate-limit store (misali Redis) da gwajin yadda ake rarraba ƙuntatawa tsakanin instances.
- Wannan backend bai karɓi kuɗi ko aika airtime/data ba. OTP da oda suna dawowa da HTTP 503 da gangan.
- Kada a yi deployment ga jama'a kafin HTTPS, secrets manager, auth provider, provider adapter, monitoring, backups da legal/compliance review.
