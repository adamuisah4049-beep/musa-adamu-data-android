# MUSA ADAMU DATA — Binciken ƙa'idoji da ƙofofin wallafawa

**An bincika:** 22 Disamba 2026  
**Yanayin takarda:** Binciken farko ne; ba shawarar lauya ba ce, kuma ba ta maye gurbin amincewar CBN ko provider ba.

## 1. Hukuncin tsarin kuɗi

Manufar samfurin ta haɗa deposit, wallet, transfer da withdrawal. Amma ba za a ɗauka cewa samun payment gateway ya ba MUSA ADAMU DATA izinin riƙe kuɗin kwastomomi ba.

CBN circular kan licence categorisation ya bayyana cewa:
- lasisin Mobile Money Operator (MMO) ne ke ba da damar riƙe kuɗin kwastomomi;
- Switching & Processing da Payment Solution Services ba su da izinin riƙe kuɗin kwastomomi kawai saboda suna sarrafa biyan kuɗi;
- tsarin MMO ya ƙunshi ƙirƙira da kula da wallet/e-money.

Saboda haka hanyar farko ita ce neman **rubutacciyar yarjejeniyar haɗin gwiwa da banki ko CBN-licensed MMO** wanda ya amince a sarari da:
- wallet account/customer funds model;
- deposit/top-up;
- transfer tsakanin masu amfani, idan yana cikin izinin samfurin;
- withdrawal/redemption;
- KYC tiers, transaction limits, fees, settlement, dispute handling da reconciliation;
- yadda za a nuna sunan partner da matsayin MUSA ADAMU DATA ga kwastoma.

Kada a zaɓi provider bisa sunansa kawai. A sake tabbatar da lasisi a jerin CBN na yanzu, sannan a samu amincewar product/compliance team a rubuce.

## 2. Jerin abokan hulɗa da za a tantance

### A. Wallet / riƙe kuɗin kwastoma
A fara tantance bankuna da MMO da ke cikin jerin CBN na yanzu. Misalan sunayen da ke jerin CBN da aka duba sun haɗa da OPay Digital Services, PalmPay, Pagatech, KongaPay da eTranzact. Wannan ba yana nufin sun amince da MUSA ADAMU DATA ba, ko cewa duk suna bayar da white-label wallet API ba. Sai an tabbatar da lasisi, samfurin API, eligibility, commercial terms da rubutacciyar amincewa.

### B. Payment collection / checkout
Paystack da Interswitch suna cikin jerin CBN na masu lasisin payment/switching da aka duba, kuma suna wallafa hanyoyin karɓar biyan kuɗi. Za a tantance su don karɓar kuɗin sayen kaya/hidima da checkout. Kada a ɗauka wannan kaɗai ya ba su ikon zama wallet custodian ko ba MUSA DATA izinin e-money ba.

### C. VTU / airtime / data
A tantance masu samar da VTU daban da wallet partner. A buƙaci sandbox, product catalogue, pricing, idempotency, transaction status API, webhook signing, reversal/refund rules, SLA da reconciliation. Kada a saka live credentials a source code ko APK.

## 3. Kariyar bayanan kwastoma

Nigeria Data Protection Act 2023 da NDPC GAID sun zama tushen aikin privacy:
- bayyana controller/processor, dalilin tattara bayanai, nau'in bayanai, recipients, haƙƙoƙin kwastoma da hanyar korafi a Hausa/English;
- tattara mafi ƙarancin bayanan da ake buƙata;
- samun lawful basis da consent inda doka ta buƙata;
- kulla yarjejeniyar data processing da vendors;
- aiwatar da encryption, access control, logging, retention/deletion da incident response;
- yin DPIA idan aikin na iya haifar da babban haɗari;
- sanar da NDPC cikin sa'o'i 72 idan breach ya cika sharuddan doka, tare da sanar da mutanen da abin ya shafa idan akwai babban haɗari.

A tabbatar da matsayin MUSA DATA a matsayin data controller, ko data processor, da duk wani wajibcin rajista/annual compliance da NDPC ya shafa tare da ƙwararren mai ba da shawarar doka.

## 4. Google Play release gate

Kafin Play Store:
- cika Financial features declaration da gaskiya; wallet, payments/transfers da sauran fasalolin da app ke bayarwa su bayyana daidai;
- samar da privacy policy da disclosures da suka dace da dokar Najeriya;
- gina Android App Bundle (AAB), ba debug APK kawai ba;
- amfani da Play App Signing da upload key da aka adana lafiya;
- tabbatar da package name, app access instructions, support contact, screenshots, store listing da content declarations;
- gudanar da internal/closed testing, sannan staged production rollout bayan an kammala gwaje-gwaje.

## 5. Ƙofofin wallafawa

### Gate 1 — Product & legal
- an tabbatar da kamfanin/merchant identity da takardun da provider ke buƙata;
- an zaɓi wallet partner mai izini;
- an samu rubutacciyar amincewa da ainihin deposit/transfer/withdrawal model;
- an kammala sharuddan KYC/AML, complaints, refunds, fees da safeguarding.

### Gate 2 — Engineering
- server-side double-entry ledger da immutable audit trail;
- signed webhook verification da idempotency;
- database transactions da locking don concurrent wallet movements;
- reconciliation da daily settlement reports;
- rate limits, fraud controls, secrets manager, encryption, backups da disaster recovery;
- tests na duplicate, delayed, failed, reversed da disputed transactions.

### Gate 3 — Privacy & security
- privacy notice, terms, complaints policy da data-processing agreements;
- DPIA idan ya zama wajibi;
- penetration/security review da remediation;
- breach response da support escalation.

### Gate 4 — Release
- AAB mai signed upload;
- Play Console financial declaration;
- store listing da app access;
- staged rollout da rollback plan;
- live financial functions su kasance a kashe har sai gates 1–3 sun cika kuma provider ya ba da live approval.

## 6. Hukuncin yanzu

- **Za a ci gaba:** full wallet-first product, backend, ledger, customer app, admin dashboard, service catalogue, testing da privacy/security groundwork.
- **Ba za a kunna ba tukuna:** live deposits, customer-to-customer transfers, withdrawals, ko duk wani abu da zai karɓa/riƙe kuɗin jama'a.
- **Ba za a kira debug APK production ba:** sai an gina signed AAB, an kammala Play declarations da testing.
- **Ba za a yi alkawarin ranar wallafawa ba:** har sai provider, compliance da release gates sun cika.

## 7. Tushen hukuma da aka duba

- CBN — Payment Service Providers register: https://www.cbn.gov.ng/PaymentsSystem/PSPs.html
- CBN — New licence categorisations circular: https://www.cbn.gov.ng/out/2020/ccd/categorization%20of%20psps.pdf
- CBN — Framework and Guidelines on Mobile Money Services in Nigeria: https://www.cbn.gov.ng/Out/2021/CCD/Framework%20and%20Guidelines%20on%20Mobile%20Money%20Services%20in%20Nigeria%20-%20July%202021.pdf
- NDPC — Nigeria Data Protection Act 2023: https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf
- NDPC — GAID 2025: https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf
- Google Play — Financial Services policy: https://support.google.com/googleplay/android-developer/answer/9876821
- Google Play — Financial features declaration: https://support.google.com/googleplay/android-developer/answer/13849271
- Android Developers — Upload app bundle: https://developer.android.com/studio/publish/upload-bundle
