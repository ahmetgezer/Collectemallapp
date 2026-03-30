# Custom Auth Email Kurulumu (TR)

Bu dokuman, Firebase'in varsayilan mail sablonlari yerine kendi SMTP servisiniz ile
dogrulama ve sifre sifirlama mailleri gondermek icin gerekli ayarlari anlatir.

## 1) App tarafi env (Expo)

`.env` dosyaniza ekleyin:

```env
AUTH_EMAIL_API_URL=https://your-domain.com
AUTH_EMAIL_API_KEY=your-public-client-key
```

Not: `AUTH_EMAIL_API_KEY` istemci tarafinda gorunebilir. Bu key tek basina guvenlik
saglamaz; backend tarafinda rate-limit ve token dogrulama zorunludur.

## 2) Backend env (auth-email-server)

`.env` dosyaniza su degiskenleri ekleyin:

```env
AUTH_EMAIL_BIND=127.0.0.1
AUTH_EMAIL_PORT=8790
AUTH_EMAIL_SERVER_KEY=your-server-key
AUTH_EMAIL_APP_NAME=Collect 'Em All
AUTH_EMAIL_ACTION_URL=https://collectemallapp.com/auth/action

AUTH_EMAIL_SMTP_HOST=smtp.your-provider.com
AUTH_EMAIL_SMTP_PORT=587
AUTH_EMAIL_SMTP_SECURE=false
AUTH_EMAIL_SMTP_USER=noreply@collectemallapp.com
AUTH_EMAIL_SMTP_PASS=your-smtp-password
AUTH_EMAIL_FROM_NAME=Collect 'Em All
AUTH_EMAIL_FROM_ADDRESS=noreply@collectemallapp.com
AUTH_EMAIL_REPLY_TO=support@collectemallapp.com

FIREBASE_SERVICE_ACCOUNT_JSON=./collect-em-all-4602938-firebase-adminsdk-fbsvc-555e733998.json
```

## 3) Server'i calistirma

```bash
npm install
npm run auth:email
```

Saglik kontrolu:

```bash
curl http://127.0.0.1:8790/api/health
```

## 4) Endpointler

- `POST /api/auth-email/send-verification`
  - Header: `Authorization: Bearer <firebase-id-token>`
  - Header (opsiyonel ama onerilir): `x-auth-email-key: <AUTH_EMAIL_SERVER_KEY>`
  - Body: `{ "locale": "tr" }`

- `POST /api/auth-email/send-reset`
  - Header (opsiyonel ama onerilir): `x-auth-email-key: <AUTH_EMAIL_SERVER_KEY>`
  - Body: `{ "email": "user@example.com", "locale": "tr" }`

`send-reset` endpoint'i guvenlik icin user var/yok bilgisini disariya acmaz.

## 5) Firebase tarafi

1. `Authentication > Settings > Authorized domains` icine
   `collectemallapp.com` domainini ekleyin.
2. `AUTH_EMAIL_ACTION_URL` olarak verdiginiz sayfa, Firebase action link query
   parametrelerini (`mode`, `oobCode`, `apiKey`) dogru sekilde islemelidir.
3. Bu repo icinde ornek handler sayfasi:
   - `docs/auth-action.html`
   - Bu dosyayi web sunucunuza `https://collectemallapp.com/auth/action` olarak yayinlayin.

## 6) Uygulama entegrasyonu

Bu repo icinde su noktalar custom API'yi kullanacak sekilde ayarlanmistir:

- `src/hooks/useFirebaseCloudSync.js` (forgot password)
- `Root.js` (verify mail gonderimi)

`AUTH_EMAIL_API_URL` bos birakilirsa sistem otomatik olarak Firebase'in varsayilan
mail fonksiyonlarina geri doner (fallback).

## 7) Guvenlik checklist

1. `send-verification` endpointinde Firebase ID token dogrulamasi zorunlu.
2. `send-reset` endpointinde user enumeration engellemesi zorunlu.
3. IP ve endpoint bazli rate-limit zorunlu.
4. Service account anahtari sadece server tarafinda kalmali.
5. SMTP sifresi ve server key asla mobil uygulamaya gomulmemeli.
