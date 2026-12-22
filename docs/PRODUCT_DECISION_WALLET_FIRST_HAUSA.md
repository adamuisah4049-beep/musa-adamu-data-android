# MUSA ADAMU DATA — Hukuncin Tsarin Cikakken Wallet da Kasuwanci

**Matsayi:** Shawarar samfur da ginshikin aiwatarwa  
**Branch:** `wallet-first-foundation`  
**Manufa:** Gina MUSA ADAMU DATA a matsayin cikakkiyar manhajar kamfani, ba manhajar sayen data kawai ba.

## 1. Hukuncin samfur

MUSA ADAMU DATA zai ƙunshi waɗannan manyan sassa:

1. Rijistar kwastoma, shiga da tabbatar da asusu.
2. Wallet da tarihin ma'amaloli.
3. Deposit/top-up ta hanyar abokin hulɗar kuɗi mai izini.
4. Transfer tsakanin kwastomomi, idan abokin hulɗar kuɗi ya amince da wannan samfurin.
5. Withdrawal zuwa asusun banki ko sauran hanyoyin da abokin hulɗar ya tallafa.
6. Siyan airtime da data daga masu samar da VTU.
7. Sauran hidimomin kasuwanci da za a ƙara a matsayin kayayyaki/hidimomi masu zaman kansu.
8. Admin dashboard, rahotanni, kula da kwastomomi da warware korafe-korafe.

Ba za a rage samfurin zuwa data/airtime kawai ba. Deposit, wallet, transfer da withdrawal suna cikin manufar samfurin.

## 2. Ka'idar tsaro da bin doka

Ba za a karɓi ko riƙe kuɗin jama'a kai tsaye a asusun MUSA ADAMU DATA ba tare da tsarin doka da izinin da ya dace ba. Za a haɗa deposit, transfer da withdrawal ta banki ko payment/financial-service partner mai lasisi kuma wanda ya tabbatar da cewa yana tallafa wa irin wannan samfurin.

Idan ba a samu abokin hulɗa mai izini ko amincewar samfurin ba, za a bar wannan hanyar a kashe. Ba za a ƙirƙiri ma'aunin kuɗi na ƙarya ko a nuna cewa an kammala biyan kuɗi ba.

## 3. Ginshikin wallet

- Ledger na uwar-garke (server-side) ne kaɗai zai zama tushen gaskiyar ma'auni; ba localStorage ko lissafin wayar kwastoma ba.
- A yi amfani da double-entry accounting: kowace ma'amala tana da debit da credit masu daidaito.
- Kada a gyara ko goge tsohon ledger entry; gyara kuskure ta reversal/adjustment mai cikakken audit trail.
- Kowace ma'amala ta samu unique reference da idempotency key don hana maimaita caji ko ƙara kuɗi sau biyu.
- Deposit ya fara da `pending`; sai a tabbatar da sahihin signed webhook ko server-to-server verification daga provider kafin a rubuta kuɗi a ledger.
- Withdrawal da transfer su bi authentication mai ƙarfi, limits, fraud checks da tabbatar da sakamakon provider.
- A yi reconciliation tsakanin ledger da bayanan provider a kai a kai.
- A adana audit log na ayyukan admin; admin ba zai iya ƙirƙirar kuɗi ko canza ma'auni ba tare da izini da dalili mai bin sawu ba.

## 4. Matsayin ma'amala

Matsayai na gama-gari: `pending`, `processing`, `successful`, `failed`, `reversed`, `refunded`.

Kada a nuna `successful` sai an samu tabbaci daga tushen da aka amince da shi. Idan provider ya kasa ko bai amsa ba, a bar ma'amala a matsayin da ya dace sannan a yi reconciliation; kada a sake caji a makance.

## 5. Tsarin gine-gine

- Backend API da PostgreSQL su kula da kwastomomi, wallet ledger, orders da audit logs.
- Authentication, OTP da session su kasance a uwar-garke; kada a ajiye PIN, OTP, API key ko sirrin provider a cikin app.
- Payment partner ya kula da hanyoyin deposit/checkout da sauran ayyukan kuɗi da ya amince da su.
- VTU partner ya kula da airtime/data da sauran digital services.
- Webhook endpoints su tabbatar da sa hannun provider, su yi idempotency, su kuma rubuta sakamakon cikin database transaction.
- Android app ya zama hanyar shiga sabis; ba shi ne wurin adana kuɗi ko tabbatar da biyan kuɗi ba.

## 6. Matakan aiwatarwa

### Mataki A — Abubuwan da za a iya ginawa yanzu
- Ƙayyade database schema na customers, wallets, ledger accounts, ledger entries, transactions, provider events, service orders da admin audit.
- Gina ledger service da gwaje-gwajen da ke tabbatar da cewa debit da credit suna daidaito.
- Gina API contracts na deposit, transfer, withdrawal da wallet statement a matsayin endpoints masu tsaro.
- Gina UI screens da status na gaskiya, ba tare da kunna kuɗin gaske ba.
- Ƙara tests na idempotency, concurrent requests, reversal da permission boundaries.

### Mataki B — Abubuwan da ke buƙatar abokin hulɗa
- Zaɓi banki/PSP/financial institution mai lasisi wanda ya rubuta cewa yana tallafa wa deposit, transfer, withdrawal da wallet model ɗin.
- Kammala KYC/AML, limits, dispute/refund, safeguarding da reconciliation tare da provider da ƙwararren mai ba da shawarar doka a Najeriya.
- Samu sandbox credentials ta secret manager; kada a saka su cikin GitHub source ko APK.
- Gwada sandbox end-to-end kafin a yi tunanin live transactions.

### Mataki C — Fitarwa ga jama'a
- Kammala security review, privacy/data-protection review, load/failure testing da incident/support process.
- Yi signed release build, sannan a yi staged rollout.
- Kada a kunna live transactions ko a wallafa a matsayin cikakken sabis sai an kammala dukkan ƙofofin izini, provider, tsaro da gwaji.

## 7. Abubuwan da ba za a yi ba

- Ba za a yi amfani da localStorage a matsayin wallet ledger ba.
- Ba za a nuna deposit/withdrawal/transfer na gaske alhali demo ne ba.
- Ba za a saka provider secrets, OTP secrets ko private signing keys a cikin app ko repository ba.
- Ba za a yi amfani da kuɗin jama'a ko buɗe live payment ba tare da provider approval da doka ba.
- Ba za a goge ko lalata aikin da ke main branch ba; ana yin wannan aikin a branch na musamman domin a duba shi kafin haɗawa.

## 8. Ma'aunin kammalawa

Ana iya cewa wallet foundation ya shirya don sandbox ne kawai idan:
- ledger entries suna daidaita a kowane gwaji;
- webhook signature da idempotency suna aiki;
- ba a iya ƙara balance ta client request;
- an gwada duplicate, delayed, failed da reversed provider events;
- audit trail da reconciliation suna aiki;
- duk endpoints suna buƙatar izinin da ya dace.

**Muhimmin bambanci:** kammala foundation ko sandbox ba yana nufin an samu izinin karɓar kuɗin jama'a ko an haɗa provider na gaske ba.
