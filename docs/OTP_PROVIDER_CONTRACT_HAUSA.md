# MUSA ADAMU DATA — Yarjejeniyar Haɗin OTP Provider

**Matsayi:** Interface da gwaje-gwaje ne kawai. Ba a haɗa SMS/OTP provider, ba a aika saƙon OTP, kuma ba a kunna rajistar masu amfani ta backend ba.

## Manufa

A ware aikin OTP daga sauran backend domin daga baya a iya haɗa kamfanin OTP ta hanyar adapter ba tare da saka API key a Android app ko PWA ba.

## Interface

Fayil: `backend/src/providers/otp-provider.js`

Adapter yana samar da ayyuka biyu:

- `requestCode({ phoneE164, purpose })` — neman provider ya aika lambar tabbatarwa.
- `verifyCode({ phoneE164, code })` — tambayar provider ya tabbatar da lambar.

Sakamakon da ake tsammani:

- Neman OTP: `accepted`, tare da `providerReference` mara sirri.
- Tabbatarwa: `verified`, `invalid`, `expired`, ko `locked`.
- Idan ba a saita provider ba: `not_configured`.

A wannan mataki, adapter na default yana mayar da `not_configured` ga dukkan kira. Ba ya aika SMS, ƙirƙirar OTP, ko karɓar tabbatarwa ta ƙarya.

## Ka'idojin tsaro kafin haɗa provider na gaske

1. A yi amfani da sandbox account da takardun API na hukuma; kada a ƙirƙiri ko hasashen credentials.
2. API key da secrets su kasance a secret manager na backend kawai, ba cikin APK, PWA, Git, ko browser storage ba.
3. A daidaita lambar waya zuwa E.164 a server kafin aika buƙata.
4. OTP ya kasance na ɗan lokaci, amfani sau ɗaya, kuma provider ya sarrafa expiry da yawan yunƙurin kuskure.
5. A sa rate limit na musamman ga kowace waya da IP; a guji bayyana ko lambar waya tana da account.
6. Kada a rubuta OTP, API key, ko cikakken bayanan sirri a logs. A adana provider reference kawai idan ya zama dole.
7. A tabbatar da cewa verify response na provider ne, ba amincewa da abin da client ya aika ba.
8. A gwada expired, invalid, reused, locked, timeout, provider outage da yawan buƙatu a sandbox.

## Abin da bai kamata a kunna ba tukuna

- `POST /api/v1/auth/otp/request` da `verify` su ci gaba da mayar da 503 har sai an haɗa provider da cikakken tsarin server-side attempt limits.
- Kada a ƙirƙiri session ko a saita `phone_verified_at` saboda gwajin adapter kaɗai.
- Kada a yi amfani da OTP na gaske ko kuɗin SMS kafin a amince da provider, farashi da sharuɗɗansa.

## Gwajin da aka ƙara

- Default adapter ya kasa buɗe OTP idan babu provider.
- Adapter yana miƙa request da verify ga provider da aka saka.
- Ana ƙin provider mara cika interface.

Wannan mataki ba production deployment ba ne, kuma ba ya canza APK V6.1 recovery baseline.
