# MUSA ADAMU DATA — Tantance OTP Provider (Nigeria)

**Ranar bincike:** 21 Disamba 2026  
**Matsayi:** Binciken takardun hukuma ne. Ba a buɗe asusu, ba a karɓi API key, ba a tura SMS, kuma ba a kashe kuɗi ba.

## Hukuncin fasaha

A matsayin matakin farko, a tantance **Termii** don sandbox na OTP na lambobin Najeriya. Takardunsa suna da endpoint na ƙirƙira token da endpoint na tabbatar da token; ana amfani da lambar waya a tsarin ƙasa da ƙasa, kuma ana saita tsawon lokaci da yawan yunƙurin. Wannan ya fi dacewa da interface ɗin provider-neutral da muka riga muka gina. Amma sai an tabbatar da ainihin yadda OTP ɗin ke isarwa ta SMS a account ɗin MUSA DATA, farashi, sender ID/route, da yanayin sandbox kafin a rubuta adapter ko a aika saƙo.

**Twilio Verify** ya zama madadin idan an fi buƙatar managed verification da fraud controls. Takardun hukuma sun lissafa tallafin Verify ga ƙasashen da Twilio Messaging ke tallafawa; dole a tabbatar da Nigeria a Geo Permissions na ainihin account. Nigeria SMS pricing da aka nuna a ranar bincike: outbound SMS $0.3868/message, kuma Verify yana da kuɗin $0.05 ga kowace nasarar verification tare da kuɗin channel/carrier. Wannan na iya zama tsada; a nemi cikakken quote kafin zaɓi.

## Abin da takardun Termii suka nuna

- API key yana samuwa a dashboard; kada ya shiga APK, PWA, browser storage ko Git.
- In-App Token API: `POST /api/sms/otp/generate`; yana karɓar `phone_number` a international format, `pin_type`, `pin_attempts`, `pin_time_to_live` da `pin_length`.
- Verify Token API: `POST /api/sms/otp/verify`; yana karɓar `pin_id` da `pin`, sannan ya mayar da matsayin token.
- Dole a yi amfani da BASE_URL na account ɗin da ke dashboard.
- Takardun In-App Token suna nuna OTP a cikin JSON response. Don haka dole ne backend ya hana logging na response/body gaba ɗaya; kada a taɓa aika wannan response zuwa app ko client.
- Kada a ɗauka cewa endpoint ɗin ya yi daidai da SMS delivery har sai an tabbatar a sandbox da Termii support.

## Abin da takardun Twilio suka nuna

- Verify yana sarrafa verification flow; API yana tabbatar da lambar da user ya shigar.
- Nigeria SMS pricing page ta nuna $0.3868 ga outbound SMS (pricing current as of November 2026).
- Verify pricing page ta nuna $0.05 ga successful verification, ƙari da kuɗin channel.
- Dole a duba Verify Geo Permissions da sender ID registration/deliverability ga Nigeria kafin gwaji.
- A nemi quote na musamman idan ana sa ran yawan verification.

## Matakan da ba za a tsallake ba

1. Mai aikin ya zaɓi provider; a tabbatar da account na kasuwanci da legal entity.
2. A buɗe sandbox/test environment; a tabbatar da Nigeria delivery, sender ID, OTP expiry, attempt limits da verify response.
3. A samu rate card a rubuce, billing currency, minimum top-up, refund/failed delivery policy da support SLA.
4. A adana API key a secret manager na backend kawai; kada a tura shi ta chat ko GitHub.
5. A gina adapter mai timeout, response validation, request correlation da redacted logs.
6. A haɗa database challenge state, phone normalization, anti-enumeration response, per-IP da per-phone-hash rate limits, expiry da single-use semantics.
7. A gwada success, wrong code, expired, reused, locked, timeout, provider outage, duplicate request da SMS delivery failure a sandbox.
8. Sai bayan duk gwaje-gwaje, security review da izinin mai aikin, a kunna OTP ga pilot users. Production release sai da amincewa ta musamman.

## Abin da yake nan a repo

- `backend/src/providers/otp-provider.js`: provider-neutral interface.
- `backend/src/app.js`: OTP routes suna fail-closed da HTTP 503; an ƙara IP rate limits.
- `database/migrations/002_auth_catalog_audit.sql`: OTP challenge schema foundation.
- Ba a haɗa Termii ko Twilio adapter ba. Ba a kunna OTP ko aika SMS ba.

## Official references

- Termii In-App Token: https://developers.termii.com/in-app-token/
- Termii Verify Token: https://developers.termii.com/verify-token
- Termii Authentication: https://developers.termii.com/authentication
- Twilio Verify supported countries/deliverability: https://www.twilio.com/docs/verify/verify-countries-and-regions-deliverability
- Twilio Nigeria SMS pricing: https://www.twilio.com/en-us/sms/pricing/ng
- Twilio Verify pricing: https://www.twilio.com/en-us/verify/pricing
