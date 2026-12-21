# MUSA ADAMU DATA — Shirin Buɗe Asusun Termii da Gwajin OTP

**Matsayi:** Shiri ne kawai. Ba a buɗe asusu, ba a saka API key, ba a aika SMS, kuma ba a kashe kuɗi ba.

## Abin da muka yanke

Termii shi ne zaɓin farko da za mu tantance, amma ba mu ɗauka cewa kowane endpoint na OTP yana aika SMS ba. Takardar Termii ta **In-App Token** ta ce endpoint ɗin yana mayar da OTP a cikin JSON domin app/web su yi amfani da shi. Wannan ba ya tabbatar da cewa an aika SMS ga mai amfani. Saboda haka ba za mu haɗa wannan endpoint a matsayin SMS OTP ba tare da rubutacciyar tabbatarwa daga Termii ba.

## Matakan buɗe asusu — ba tare da biyan kuɗi ba

1. Je zuwa https://termii.com/ ka zaɓi Sign up.
2. Yi amfani da adireshin email ɗin kasuwancin MUSA ADAMU DATA wanda kai ka mallaka kuma za ka iya shiga.
3. Ka kammala tabbatarwar da Termii ya nema. Kada ka tura mana password ko API key.
4. Bayan shiga dashboard, duba Settings → API token domin ganin API key da account-specific BASE URL. Kada ka saka su a GitHub, APK, PWA, browser storage ko chat.
5. Kafin ka yi top-up ko ka kunna saƙon da ake biya, ka nemi Termii ya tabbatar da:
   - Wane endpoint ne ke aika SMS OTP zuwa lambobin Najeriya (+234)?
   - Shin endpoint ɗin yana ƙirƙira OTP kuma yana aika SMS, ko yana mayar da lambar ne kawai ga backend?
   - Shin Verify Token yana tabbatar da lambar da aka aika ta wannan endpoint ɗin?
   - Shin akwai sandbox/test mode da lambobin gwaji marasa kuɗi?
   - Wane sender ID/route ake buƙata, kuma an amince da shi a Najeriya?
   - Menene farashin SMS na OTP, haraji, minimum top-up, da kuɗin saƙon da bai kai ba?
   - Yaya ake samun delivery report, da kuma menene support SLA?
6. Ajiye amsoshin farashi da fasaha a rubuce kafin a yanke shawarar amfani da sabis.

## Muhimmin bambanci na API

- In-App Token: `POST /api/sms/otp/generate`; takardar hukuma ta ce OTP yana dawowa a JSON. Kada a aika wannan response zuwa app ko a rubuta shi a log. Kada a ɗauke shi a matsayin SMS delivery ba tare da tabbatarwa ba.
- Verify Token: `POST /api/sms/otp/verify`; yana karɓar `pin_id` da `pin`. Dole a tabbatar da cewa yana aiki da ainihin flow ɗin SMS da aka zaɓa.
- BASE URL na account ɗin Termii ne; kada a hard-code URL na wani account.
- API key yana cikin request body bisa takardar authentication; saboda haka dole a yi amfani da HTTPS, a ɓoye request body daga logs, kuma a adana key a backend secret manager kawai.

## Abin da za mu yi a repo bayan an tabbatar da API

1. Rubuta Termii adapter a backend bisa endpoint ɗin SMS OTP da aka tabbatar.
2. Sanya timeout, strict response validation, error mapping, request correlation, da redacted logs.
3. Ƙara phone normalization zuwa E.164 da per-phone HMAC rate limit; kada a adana lambar waya a matsayin rate-limit key.
4. Haɗa database challenge lifecycle: expiry, attempt counter, one-time use, lockout, da audit events.
5. Gwada success, wrong/expired/reused code, rate limit, timeout, provider outage, delivery failure, da duplicate requests.
6. Ci gaba da barin OTP routes suna HTTP 503 har sai gwaje-gwajen sandbox da security review sun wuce.
7. A kunna live OTP ne kawai bayan amincewar mai aikin; kada a yi amfani da kuɗin saƙo ba tare da amincewa ba.

## Abubuwan da ba za a taɓa nema a chat ba

- Termii password
- API key ko access token
- OTP na ainihi
- Banki ko katin biyan kuɗi

## Hanyoyin hukuma

- Rajista da BASE URL: https://developers.termii.com/
- Authentication/API key: https://developers.termii.com/authentication
- In-App Token: https://developers.termii.com/in-app-token/
- Verify Token: https://developers.termii.com/verify-token
- Farashi: https://termii.com/pricing
- Sharuɗɗa: https://termii.com/terms

## Halin backend a yanzu

Backend ɗin MUSA DATA yana da provider-neutral OTP contract da database challenge foundation. OTP request/verify endpoints suna fail-closed da HTTP 503. Wannan shiri bai kunna OTP ba, bai canza APK V6.1 recovery baseline ba, kuma bai aika SMS ba.
