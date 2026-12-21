# MUSA ADAMU DATA — Kundin Binciken Haɗa OTP, API da Backend

**Ranar tattarawa:** 21 Disamba 2026  
**Matsayi:** Kundin bincike da shirin gwaji. Ba hujjar cewa an buɗe asusu, an karɓi credentials, an yi sandbox transaction, ko an tura production ba.

## 1. Takaitaccen hukunci

A fara da samfurin **VTU-first**: rajistar abokin ciniki, sayen airtime/data ta hanyar mai samarwa, da biyan kuɗi ta hosted checkout. Kada a fara da customer wallet mai riƙe kuɗin jama'a, deposits, withdrawals ko transfers har sai an samu tantancewar doka da tsarin lasisi/abokin hulɗa.

Shawarar mataki na gaba:
- **OTP:** a tantance Termii a matsayin ɗan takarar farko na gwajin SMS OTP a Najeriya; a kwatanta da Africa's Talking. Twilio ya zama madadin idan farashi da isar da saƙo a Najeriya sun dace.
- **VTU:** a nemi sandbox onboarding daga Paga Engine da Interswitch Quickteller; a kwatanta su da Paybeta. Kada a zaɓi provider bisa takardun API kaɗai.
- **Payments:** a tantance hosted checkout na Paga ko Paystack daban da VTU aggregator. A tabbatar da settlement, fees, refunds, webhook da merchant onboarding.
- **Hosting:** a ci gaba da local Docker/PostgreSQL da GitHub CI; sai an kammala sandbox kafin zaɓen hosting mai biyan kuɗi.
- **Sirri:** duk API secrets su zauna a backend secret store; kada su shiga APK, JavaScript, GitHub ko tattaunawa.

## 2. Matsayin aikin da aka tabbatar

- Backend yana amfani da Node.js 22, Express da PostgreSQL.
- Akwai liveness/readiness endpoints, CORS allowlist, Helmet, rate limiting, JSON body limit, da amsoshin API masu tsari.
- API na OTP request/verify yana mayar da 503 da gangan har sai an haɗa provider.
- API na order da product catalog ba sa yin saye na gaske tukuna.
- Migrations 001 da 002 suna tsara users, sessions, orders, provider events, audit events, OTP challenges, service catalog da order status history.
- Migration 002 yana adana digest na OTP ne kawai a nan gaba; ba ya nufin an riga an gina OTP service.
- GitHub Actions bayan merge na PR #7: backend checks da Android APK build sun kammala da success. Wannan ba production deployment ba ne.
- Ba a ƙirƙiri asusun hosting/database/provider ba; ba a karɓi credentials ba; ba a yi transaction na gaske ba.

## 3. OTP/SMS provider — jerin tantancewa

### Termii — ɗan takarar farko don sandbox
Takardun Termii suna nuna REST SMS API a Najeriya, da misalin aika saƙo zuwa lambar ƙasa da +234. Akwai API references da hanyoyin SMS/voice/token a bayanan bincikenmu. Dole ne a tabbatar da ainihin OTP endpoints, verification flow, sender ID approval, DND routing, delivery reports, rate limits, pricing da data-processing terms kai tsaye da Termii kafin zaɓi.

Official starting points:
- https://termii.com/
- https://developer.termii.com/connections

### Africa's Talking — madadin da za a gwada
Yana da SMS, Voice, USSD da Airtime APIs a Najeriya. Sandbox ɗinsa yana ba da damar gwajin API da callbacks ba tare da amfani da lambobin abokan ciniki na gaske ba. A tabbatar da sender ID, OTP-specific verification options, coverage, DND routing, pricing da SLA.

Official starting points:
- https://nigeria.africastalking.com/
- https://help.africastalking.com/en/articles/1170660-how-do-i-get-started-on-the-africa-s-talking-sandbox
- https://help.africastalking.com/en/articles/2258472-how-do-i-start-sending-messages

### Twilio Verify — madadin duniya, sai an tabbatar da economics
Twilio Verify yana ba da managed verification; farashinsa ya ƙunshi kuɗin verification tare da kuɗin tashar saƙo da na ƙasar. Shafin farashi ya nuna cewa farashin SMS na Najeriya ya bambanta da sauran ƙasashe, don haka a samo quote/current rates kafin yanke shawara.

Official starting points:
- https://www.twilio.com/en-us/verify
- https://www.twilio.com/en-us/verify/pricing
- https://www.twilio.com/en-us/sms/pricing/ng

### Abubuwan da za a tambayi kowane OTP provider
1. Shin ana iya aika OTP zuwa MTN, Airtel, Glo da 9mobile a Najeriya?
2. Wane sender ID ne ake buƙata, kuma nawa ne lokacin approval?
3. Wane route ne ke kai saƙo ga DND numbers?
4. Akwai API na generate + verify ko SMS send kawai?
5. Menene farashin kowane SMS/verification, failed delivery, retries da minimum funding?
6. Menene SLA, delivery reports, webhook signature, retry da incident support?
7. Ina ake sarrafa/ajiye bayanan waya, tsawon lokacin retention, da tsarin sharewa?
8. Akwai sandbox da test cases na success, invalid code, expired code, resend da rate limit?

**OTP security design:** OTP ya zama gajere da expiry mai tsauri (misali minti 5 a matsayin ƙimar farko da za a gwada), a iyakance ƙoƙari da yawan resend, a ɗaure challenge da lambar waya da manufarsa, a hana reuse, a adana keyed digest kawai, a yi constant-time comparison, a kare account enumeration, sannan a soke challenge bayan nasara. A yi rate limits ta IP da phone, tare da shared store idan backend ya zama multi-instance. Kada a rubuta OTP a logs.

## 4. Airtime/data API — kwatancen farko

### Paga Engine — ɗan takarar farko don sandbox pilot
Official docs sun bayyana airtime/data na MTN, Airtel, Glo da 9mobile, operator/bundle lookup, business balance, transaction reference da status response. Paga ya bayyana signed requests (SHA-512), IP allowlisting da signed callbacks. CBN page da aka duba ya lissafa Pagatech Limited a Mobile Money Operator category; wannan ba ya ba MUSA DATA lasisi ko damar riƙe kuɗin jama'a.

- https://developer-docs.paga.com/
- https://developer-docs.paga.com/docs/airtime-and-data-purchase
- https://developer-docs.paga.com/docs/authentication
- https://www.cbn.gov.ng/PaymentsSystem/PSPs.html

### Interswitch Quickteller VTU — babban madadin
Official docs sun bayyana VTU airtime/data ga manyan networks, QA da production endpoints, OAuth 2.0, transaction status query da statuses irin su Completed/Pending/Failed/Reversed. A tabbatar da merchant onboarding, Terminal ID, credentials, funding, fees, SLA da reversals.

- https://docs.interswitchgroup.com/docs/airtime-recharge-virtual-top-up
- https://docs.interswitchgroup.com/docs/authentication
- https://www.cbn.gov.ng/PaymentsSystem/PSPs.html

### Paybeta — candidate da ke buƙatar karin due diligence
Official docs suna nuna REST/HTTPS, sandbox da production, API key a P-API-KEY header, MTN/Airtel/Glo/9mobile, webhook da transaction query. A tabbatar da legal entity, CAC, regulatory role, settlement partner, contract, refunds, uptime/SLA, key rotation da webhook signing kafin a biya ko a yi live transaction.

- https://docs.paybeta.ng/
- https://docs.paybeta.ng/overview
- https://docs.paybeta.ng/airtime-vtu-api-integration
- https://docs.paybeta.ng/webhook-reference

**Shawara:** a fara neman sandbox access da takardun kwangila daga Paga da Interswitch; a riƙe Paybeta a jerin kwatance. Bayan samun amsoshin farashi, SLA, settlement da support, sai a zaɓi provider guda ɗaya don pilot.

## 5. Payment collection — kada a gauraya da VTU

- **Paystack:** a tantance hosted checkout, server-side transaction verification, webhook events, settlement, refund da fees. CBN ya lissafa Paystack Payment Limited a Switching & Processing category; wannan ba yana nufin MUSA DATA ta samu izini ta atomatik ba.
  - https://paystack.com/docs/payments/verify-payments/
  - https://www.cbn.gov.ng/PaymentsSystem/PSPs.html
- **Paga:** a tantance hosted checkout/collection tare da VTU business account a matsayin products daban-daban.
  - https://developer-docs.paga.com/

A duk provider: server ne zai fara transaction, ya tabbatar da status daga API ko signed webhook, ya hana replay/duplicate, ya rubuta reconciliation trail, kuma ya ba da kaya bayan an tabbatar da biyan kuɗi. Kada a amince da screenshot ko client response a matsayin tabbacin biyan kuɗi.

## 6. Hosting da database

Matakin yanzu: local Docker/PostgreSQL da CI. Kada a biya hosting, domain, SMS credits ko provider prefunding kafin a samu quote, an kammala sandbox design, kuma mai aikin ya amince da kashe kuɗi.

Abubuwan da hosting ɗin production dole ya bayar:
- HTTPS/TLS, private networking tsakanin API da database.
- Managed secrets, least-privilege access, encrypted backups da restore tests.
- Logs/metrics/alerts, uptime monitoring, incident response.
- Region/latency da ya dace da masu amfani a Najeriya.
- Clear monthly cost, backup retention, support da SLA.
- Staging da production daban.

Takardar binciken hosting da ke repo (HOSTING_AND_COST_RESEARCH_HAUSA.md) tana ɗauke da Render, HostAfrica da Naijacloud a matsayin candidates. Farashi/free-tier limits su sake tabbatarwa daga official pricing pages kafin saya.

## 7. Architecture da API contract da za a kammala

Android/PWA → HTTPS API (/api/v1) → PostgreSQL + provider adapters → OTP/SMS, VTU aggregator, hosted payment gateway.

Abubuwan API da ake buƙata:
- POST /api/v1/auth/otp/request
- POST /api/v1/auth/otp/verify
- POST /api/v1/auth/logout
- GET /api/v1/me
- GET /api/v1/catalog/networks
- GET /api/v1/catalog/products
- POST /api/v1/orders
- GET /api/v1/orders/:id
- POST /api/v1/webhooks/:provider
- payment initialization/verification endpoints idan an zaɓi payment provider.

Kowane endpoint yana buƙatar schema validation, auth/authorization, rate limit, safe errors, audit logs da idempotency inda ya dace. Provider secrets su kasance a backend secret manager kawai.

## 8. Sandbox test matrix

### OTP
- valid code; invalid code; expired code; reused code.
- too many attempts; too many resends; phone enumeration; DND/undelivered SMS.
- webhook/report duplicate; delayed delivery; provider timeout.
- number normalization: +234 E.164; reject malformed numbers.

### VTU
- MTN, Airtel, Glo, 9mobile.
- airtime success/failure/pending/timeout/no response.
- data bundle list, bundle code, price, validity, availability.
- duplicate idempotency key; repeated webhook; invalid signature; replay.
- status query after timeout; delayed success; reversal/refund.

### Payment
- successful, abandoned, failed, pending, reversed.
- webhook invalid signature, duplicate event, out-of-order event.
- server-side verify, settlement report, refund and reconciliation.
- ensure no VTU fulfilment twice for one paid order.

### App/backend
- app restart, reinstall, poor network, offline retry, session expiry/revoke.
- user A cannot access user B's order/profile.
- Android client never contains API keys or database credentials.
- backend and database backup restore test.

## 9. Matakan aiki da gate

1. **Research & due diligence:** aika tambayoyin OTP/VTU/payment providers; tattara legal entity, pricing, SLA, coverage, sandbox, settlement da data terms.
2. **Provider selection:** zaɓi OTP provider guda ɗaya da VTU provider guda ɗaya bayan amsa da kwatance; payment provider daban idan ana buƙatar hosted checkout.
3. **Backend completion:** OTP adapter, session auth, authorization, product catalog, order state machine, webhook verification, idempotency, monitoring.
4. **Sandbox integration:** gudanar da test matrix gaba ɗaya; adana test evidence.
5. **Hosting readiness:** zaɓi domain/host, secrets, backups, restore, monitoring da staging.
6. **Legal/privacy review:** tabbatar da ainihin business model, NDPA obligations, CBN role/partner da customer terms.
7. **Release gate:** signed build, security review, user acceptance, explicit owner approval.

Ba za a tsallake gate ba. Ba za a kunna live OTP billing, live VTU, payment, wallet, ko production release ba sai an kammala tantancewa, an samu amincewa da asusu/kwangila, an gwada sandbox, kuma mai aikin ya amince da duk wani kashe kuɗi ko release.

## 10. Official sources da aka duba

- CBN Payment Service Providers: https://www.cbn.gov.ng/PaymentsSystem/PSPs.html
- Paga Engine: https://developer-docs.paga.com/
- Paga airtime/data: https://developer-docs.paga.com/docs/airtime-and-data-purchase
- Interswitch VTU: https://docs.interswitchgroup.com/docs/airtime-recharge-virtual-top-up
- Paybeta docs: https://docs.paybeta.ng/
- Termii: https://termii.com/
- Africa's Talking Nigeria: https://nigeria.africastalking.com/
- Twilio Verify: https://www.twilio.com/en-us/verify
- Twilio Nigeria SMS pricing: https://www.twilio.com/en-us/sms/pricing/ng
- Paystack verify: https://paystack.com/docs/payments/verify-payments/
- NDPC: https://ndpc.gov.ng/

## 11. Abubuwan da ba a tabbatar ba

- Babu OTP provider da aka zaɓa ko aka haɗa.
- Babu VTU/payment provider da aka zaɓa ko aka haɗa.
- Babu API credentials ko sandbox transactions.
- Babu hosted backend/database ko domain.
- Babu current written quotes, SLA, merchant approval ko signed provider contracts.
- Babu live customer wallet, real payments ko telco fulfilment.

**Kammalawa:** Wannan kundin shi ne tushen bincike da tantancewa. Mataki na gaba shi ne tattara amsoshin providers da takardun onboarding, sannan a zaɓi sandbox integration bisa hujja — ba zato ba.
