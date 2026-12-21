# MUSA ADAMU DATA — Binciken Hosting da Kuɗin Fara Aiki

**Ranar bincike:** 21 Disamba 2026  
**Matsayi:** Binciken shafukan hukuma ne; ba a buɗe asusu, ba a sayi hosting/domain, kuma ba a tura backend zuwa intanet ba.

## Hukuncin da ya fi dacewa yanzu

Kada a biya hosting ko SMS/API a wannan matakin. A fara da local Docker/PostgreSQL da CI na GitHub, a kammala API, migrations, authentication adapter, tests da security checks. Wannan ba ya buƙatar kuɗin hosting.

Idan an shirya gwajin intanet:
1. A yi amfani da free/test environment na ɗan lokaci kawai, ba don riƙe bayanan abokan ciniki ko kuɗi ba.
2. A gwada latency, uptime, database backups, restore da farashi daga Najeriya.
3. A zaɓi hosting mai HTTPS, private database networking, managed backups, secret management da log/monitoring.
4. A tabbatar da monthly cost da wanda zai mallaki account kafin a kunna billing.

## Abubuwan da aka bincika

| Sabis | Abin da shafin hukuma ya nuna | Amfani / iyaka |
|---|---|---|
| Render Node.js | Free web service, TLS da GitHub deploy; yana yin sleep bayan minti 15 na rashin amfani. Paid web service daga $7/month. | Kyakkyawan gwajin preview; free tier ba production always-on ba. |
| Render PostgreSQL | Free 1 GB na kwanaki 30; bayan haka database ya zama inaccessible, sannan a share shi bayan ƙarin kwanaki 14 idan ba a upgrade ba. Paid compute daga $6/month da storage dabam. | Kada a ajiye bayanan gaske a free database mai wa'adin kwanaki 30. |
| HostAfrica HCode | Shafin ya nuna Node.js + PostgreSQL, HTTPS, daily backups da farawa daga ₦4,500/month. | Dan takara mai biyan kuɗi a Naira; a tabbatar da cikakken plan, backup retention, region, restore da SLA kafin saya. |
| Naijacloud | Shafin ya nuna free app/database a EU region; paid app na iya amfani da af-west (Port Harcourt). | Dan takarar gwaji da za a gwada latency/availability; free apps suna sleep bayan minti 15. |

Farashi da free limits na iya canzawa. Kada a ɗauki waɗannan a matsayin tayin da aka kulle.

## Shawarar fasaha

- Ci gaba da Node.js 22 + Express + PostgreSQL da muka riga muka fara.
- A ware API da database; database kada ya buɗe ga public internet.
- A yi amfani da TLS/HTTPS, environment secrets, least privilege, encrypted backups da restore drill.
- A guji free database don production; automatic backup da restore sun fi ƙaramin farashi muhimmanci.
- A sa staging da production su zama daban; kada test data ta gauraya da customer data.

## Shawarar samfur da dokokin kuɗi

Mafi aminci shi ne a fara da **VTU-only pilot**: customer ya biya odar airtime/data ta hosted checkout ko hanyar da provider ya amince da ita; a tabbatar da biyan kuɗi daga server, sannan a aika odar VTU. Kada a gina customer stored-value wallet, deposit, withdrawal ko transfer har sai an tantance legal model, lasisi/partner da CBN requirements.

CBN ya lissafo Pagatech Limited a Mobile Money Operator category, Interswitch Limited da Paystack Payment Limited a Switching & Processing category. Wannan ba ya nufin MUSA DATA ta samu lasisi ta atomatik ko za ta iya riƙe kuɗin jama'a. Interswitch KYC guidance ya ce wallet services/holding funds suna buƙatar banki mai lasisi, MMO ko PSB.

## Abin da bai kamata a biya ba tukuna

- Domain name da production hosting.
- SMS/OTP credits ko live messaging.
- VTU business prefunding.
- Payment gateway live activation.
- Kudin legal/compliance filing ko licensing.

Za a tantance waɗannan ne bayan an kammala development da sandbox tests, an samu bayanan kwangila da ainihin farashi, sannan mai aikin ya amince da kashe kuɗi.

## Official sources

- Render Node.js hosting: https://render.com/hosting/nodejs
- Render PostgreSQL: https://render.com/hosting/postgresql
- HostAfrica HCode: https://www.hostafrica.ng/hosting/node-js-hosting/
- Naijacloud: https://naijacloud.com/
- CBN Payment Service Providers: https://www.cbn.gov.ng/PaymentsSystem/PSPs.html
- CBN Mobile Money Services Guidelines: https://www.cbn.gov.ng/Out/2021/CCD/Framework%20and%20Guidelines%20on%20Mobile%20Money%20Services%20in%20Nigeria%20-%20July%202021.pdf
- Interswitch KYC Requirements: https://docs.interswitchgroup.com/docs/kyc-requirements
- Paga Engine API credentials: https://developer-docs.paga.com/docs/introduction
- Paga Airtime/Data API: https://developer-docs.paga.com/docs/airtime-and-data-purchase
- Nigeria Data Protection Act: https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf

## Hukuncin karshe

A ci gaba da gina software a GitHub branch na backend. Kada a yi deployment, saye, ko kunna live payment a yanzu. Mataki na gaba shi ne tabbatar da migration 002, gina authenticated account flow bayan zaɓen OTP provider, sannan a haɗa sandbox na VTU a bayan server adapter.
