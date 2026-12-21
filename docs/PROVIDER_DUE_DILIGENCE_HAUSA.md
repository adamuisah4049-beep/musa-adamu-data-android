# MUSA ADAMU DATA — Tantance Masu Samar da API

**Ranar:** 21 Disamba 2026  
**Matsayi:** Binciken takardun jama'a ne kawai; ba a buɗe asusun merchant ba, ba a karɓi credentials ba, ba a yi sandbox transaction ba, kuma ba a tabbatar da SLA ko farashin kwangila ba.

## Takaitaccen hukunci

- **Paga Engine:** ɗan takarar farko mai ƙarfi don gwajin haɗin airtime/data da hosted payment collection. Takardunsa suna da cikakken tsarin sandbox/live, signed requests, IP allowlisting da callbacks. PagaTech tana cikin jerin CBN na Mobile Money Operators; Paga docs kuma sun bayyana lasisin CBN/NDIC. Wannan ba ya ba MUSA DATA lasisin wallet ko damar riƙe kuɗin jama'a.
- **Interswitch Quickteller:** ɗan takarar madadin mai ƙarfi musamman VTU. Takardunsa sun nuna QA da production endpoints, OAuth 2.0, manyan networks, transaction status query, response codes da test scenarios. Yana buƙatar merchant account, Terminal ID, OAuth credentials da virtual card.
- **Paystack:** ɗan takarar karɓar kuɗi (payment collection) kawai a wannan tsarin. CBN ya jera Paystack Payment Limited a Switching & Processing. Takardunsa sun buƙaci server-side verify; webhook ba shi kaɗai ya wadatar ba domin ana aika webhook events ga successful transactions kawai.
- **Paybeta:** takardun VTU ɗinsa suna da amfani sosai: sandbox, production, MTN/Airtel/Glo/9mobile, test cases na success/pending/timeout/no response, transaction query da HMAC-SHA256 webhook signature. Amma a wannan binciken ba a samu tabbaci daga jerin CBN da muka duba cewa Paybeta kanta tana da lasisin PSP ba. Wannan ba hujjar rashin lasisi ba ce; dole a tabbatar da ainihin legal entity, CAC registration, rawar da take takawa (VTU aggregator ko payment processor), banking/settlement partner, da izinin da ya dace kafin kwangila ko ajiye kuɗi.

## Kwatanta fasaha

| Abu | Paga Engine | Interswitch Quickteller | Paybeta | Paystack |
|---|---|---|---|---|
| Airtime/data | Eh, manyan networks huɗu | Eh, manyan networks huɗu | Eh, manyan networks huɗu | Ba a tabbatar a matsayin VTU provider ba |
| Sandbox | Eh | QA/testing | Eh | Test keys |
| Live environment | Eh, bayan business approval | Eh, merchant activation | Eh, production account + compliance approval | Eh, live keys |
| Tsaron request | SHA-512 hash, IP allowlist | OAuth 2.0 bearer token | P-API-KEY, HTTPS | Secret key, HTTPS |
| Transaction result | response code/status query | query endpoint, Completed/Pending/Failed/Reversed | webhook HMAC + transaction query | verify API + webhooks |
| CBN public list | Pagatech Limited a MMO category | Interswitch Limited a Switching & Processing | Ba a tabbatar a jerin da aka duba ba | Paystack Payment Limited a Switching & Processing |

## Abubuwan da muka tabbatar daga official docs

### Paga
- Airtime/data ga MTN, Airtel, Glo, 9mobile.
- Ana samun operator list da data bundles ta API; ana saye daga business balance.
- Kowane purchase yana buƙatar unique reference number.
- Request signing ta SHA-512 da IP allowlisting; signed callbacks.
- Sandbox da Live suna da portals/keys/servers daban; live keys suna aiki bayan business approval.
- Paga docs sun bayyana Pagatech Limited tana da CBN mobile money licence kuma NDIC insured.

### Interswitch
- Quickteller VTU service v5.
- QA da production endpoints; OAuth 2.0 Client Credentials.
- Akwai transaction query musamman don timeout.
- Akwai statuses Completed, Pending, Failed, Reversed da test scenarios.
- Ana buƙatar merchant account, Terminal ID, OAuth client ID/secret da virtual card.

### Paybeta
- REST/HTTPS, sandbox da production.
- Yana tallata MTN, Airtel, Glo, 9mobile da data bundles.
- Sandbox docs suna da test cases na success, pending, timeout, empty/no response da anomalous response.
- Webhook signature: HMAC-SHA256 bisa transaction reference da secret key; a tabbatar da constant-time comparison.
- Dole ne a tabbatar da merchant legal entity, regulatory role, settlement partner da contract terms kafin a yi deposit ko live transaction.

### Paystack
- Test/live API keys.
- Verify transaction daga backend.
- Takardunsa sun ce webhooks sun fi dacewa, amma webhook events da ake turawa yanzu successful transactions ne kawai; saboda haka a yi server-side verify da reconciliation.

## Shawarar zaɓi

1. A fara da Paga Engine a matsayin ɗan takarar farko don **sandbox pilot** na airtime/data da hosted checkout, saboda cikakken flow ɗinsa, security controls da CBN/NDIC disclosures.
2. A buɗe tattaunawa da Interswitch a matsayin madadin VTU mai ƙarfi; a kwatanta farashi, funding, SLA, reversals da support.
3. A yi amfani da Paystack a matsayin madadin payment collection idan pricing, onboarding da settlement sun fi dacewa; kada a ɗauke shi a matsayin VTU provider ba tare da hujjar product ɗin ba.
4. A riƙe Paybeta a jerin tantancewa, amma kada a tura kuɗi ko live credentials har sai an samu takardun legal entity, CAC, regulatory status/partner, settlement, refunds da SLA a rubuce.

## Abubuwan da za a buƙata daga kowane provider kafin zaɓi na ƙarshe

- CAC certificate da cikakken sunan legal entity, adireshi da directors.
- Shaidar lasisi ko bayani a rubuce kan regulatory role da licensed settlement/payment partner.
- Signed contract, SLA, uptime commitments, support escalation da incident notice.
- Commission/fees, minimum funding, settlement timetable, reserve/hold policy da withdrawal fees.
- Refund/reversal process, pending/timeout handling, duplicate protection, transaction query da idempotency.
- Webhook signature specification, key rotation, retries, replay protection da IP allowlisting.
- Sandbox credentials da test cases; a yi end-to-end test ba tare da kuɗin gaske ba.
- Data processing terms, privacy/security controls, retention da breach notification.

## Tsarin gwajin sandbox da za a yi

- MTN, Airtel, Glo, 9mobile: success, failure, pending, timeout, no response, duplicate reference.
- Data bundle list: tabbatar da bundle ID, price, validity da availability.
- Webhook: valid signature, invalid signature, duplicate delivery, delayed delivery, replay.
- Payment: successful, abandoned, failed, pending, reversed; kada a deliver airtime sau biyu.
- Reconciliation: kwatanta order, provider transaction ID, payment reference, provider wallet debit da settlement report.
- Gwada network loss da app restart; status ya dawo daidai daga server, ba daga localStorage kawai ba.

## Ka'ida mai tsauri

Kada a saka API secret a APK, JavaScript, GitHub repo ko chat. A backend secret manager kawai. Kada a kunna live mode ko a karɓi kuɗin jama'a kafin legal/compliance approval, provider contract, security test da amincewar mai app kan release.

## Official references

- Paga Engine: https://developer-docs.paga.com/
- Paga airtime/data: https://developer-docs.paga.com/docs/airtime-and-data-purchase
- Interswitch Quickteller VTU: https://docs.interswitchgroup.com/docs/airtime-recharge-virtual-top-up
- Paybeta docs: https://docs.paybeta.ng/
- Paybeta webhook: https://docs.paybeta.ng/webhook-reference
- Paystack verify: https://paystack.com/docs/payments/verify-payments/
- CBN Payment Service Providers: https://www.cbn.gov.ng/PaymentsSystem/PSPs.html
