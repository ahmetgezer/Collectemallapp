# cPanel Ads Admin Kurulumu (Adim adim)

Bu yontem paylasimli cPanel hosting icin hazirlandi. Node.js gerektirmez.

## 1) Dosyalari yukle

Local projedeki su klasoru zipleyip cPanel File Manager ile yukle:

- `cpanel/ads-admin/`

Hedef:

- `/public_html/ads-admin/`

Yani su dosya acilabilir olmalı:

- `/public_html/ads-admin/index.php`

## 2) config.php olustur

`/public_html/ads-admin/config.sample.php` dosyasini kopyala:

- `config.php`

Sonra `config.php` icinde bu alanlari doldur:

- `admin_user`
- `admin_pass_hash`
- `ads_root` -> `/home/KULLANICI/public_html/ads`
- `ads_public_base_url` -> `https://collectemallapp.com/ads`
- `ads_config_path` -> `/home/KULLANICI/public_html/ads/ads.json`
- `history_dir` -> `/home/KULLANICI/private/ads-history`
- `push_tokens_path` -> `/home/KULLANICI/private/push-tokens.json`
- `push_register_key` -> uzun rastgele bir gizli anahtar

Not: `KULLANICI` yerine cPanel kullanici adin.

## 3) Sifre hash olustur

cPanel Terminal aciksa:

```bash
cd ~/public_html/ads-admin
php make-password-hash.php "GUCLU_BIR_SIFRE"
```

Uretilen hash degerini `admin_pass_hash` alanina yapistir.

## 4) Klasor izinleri

Bu klasorler yazilabilir olmali:

- `/public_html/ads/`
- `/public_html/ads/news_ads/`
- `/public_html/ads/library_ads/`
- `/public_html/ads/recommendation_ads/`
- `/home/KULLANICI/private/ads-history/`

Genelde klasor icin `755`, dosya icin `644` yeterli.

Eger upload/save hatasi alirsan gecici olarak:

- klasor: `775`

## 5) Paneli ac

Tarayicida:

- `https://collectemallapp.com/ads-admin/`

Login ol.

## 6) Kullanim

1. Sagdaki alandan gorsel yukle (news/library/recommendation)
2. Donen URL'i sol taraftaki JSON'a koy
3. `Save draft`
4. `Publish`

## 7) Guvenlik

- `make-password-hash.php` dosyasini istersen kurulumdan sonra sil
- `config.php` dosyasini git'e push etme
- Guclu sifre kullan

## 8) Push bildirim kurulumu

Panelden kullanicilara push atmak icin uygulama tarafinin token kaydetmesi gerekir.

`.env` dosyana ekle:

```env
PUSH_REGISTER_URL=https://collectemallapp.com/ads-admin/push-register.php
PUSH_REGISTER_KEY=CONFIG_PHP_ILE_AYNI_GIZLI_ANAHTAR
EAS_PROJECT_ID=182a08e1-8ad3-45cd-9d04-239dd258e407
```

Sonra yeni build al.

Not: Token kaydi icin kullanicinin cihazinda bildirim izni verilmis olmali.
