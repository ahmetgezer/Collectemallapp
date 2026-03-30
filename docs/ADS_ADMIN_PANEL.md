# Ads Admin Panel (MVP)

Bu panel, `ads/ads.json` dosyasini web arayuzu ile duzenlemek, version publish etmek ve rollback yapmak icin eklendi.

## Ne saglar?

- `ads.json` canli duzenleme
- `Save Draft` ile kaydetme
- `Publish` ile otomatik `version` arttirma (veya ozel version girme)
- Snapshot gecmisi (`ads/history/*.json`)
- Tek tik rollback
- Panelden dogrudan gorsel yukleme (news/library/recommendation klasorlerine)

## Calistirma

PowerShell:

```powershell
$env:ADS_ADMIN_USER = "admin"
$env:ADS_ADMIN_PASS = "guclu-bir-sifre"
npm run ads:admin
```

Sonra:

`http://127.0.0.1:8787`

Tarayici Basic Auth sorar, kullanici/sifre girersiniz.

## Ortam degiskenleri

- `ADS_ADMIN_USER` (varsayilan: `admin`)
- `ADS_ADMIN_PASS` (zorunlu)
- `ADS_ADMIN_PORT` (varsayilan: `8787`)
- `ADS_ADMIN_BIND` (varsayilan: `127.0.0.1`)
- `ADS_CONFIG_PATH` (varsayilan: `ads/ads.json`)
- `ADS_HISTORY_DIR` (varsayilan: `ads/history`)
- `ADS_FILES_ROOT` (varsayilan: `ads`)
- `ADS_PUBLIC_BASE_URL` (varsayilan: `https://collectemallapp.com/ads`)

## Gunluk kullanim akisi

1. Panelde JSON'u duzenle
2. Gorsel gerekiyorsa panelden yukle, URL'i al
3. JSON icine yeni URL'i koy ve `Save Draft`
4. `Publish` (istege bagli not)
5. Uygulama tarafinda 60 saniye icinde yeni config gorunur

## collectemallapp.com altinda yayin (onerilen)

1. Bu server'i VPS'te `pm2` ile calistir (ornek port `8787`)
2. Nginx ile `/ads-admin` ve `/api/ads-admin/*` reverse proxy yap
3. Basic auth'yi Nginx tarafinda da aktif tut
4. HTTPS (Let's Encrypt) zorunlu
5. IP allowlist (sadece kendi IP'lerin) ekle

## Onemli not

Bu panel dosya tabanli MVP'dir. Uretimde public internete acilacaksa:

- HTTPS arkasina alin
- IP allowlist veya VPN ekleyin
- Guclu sifre + sifre rotasyonu yapin
- Mumkunse reverse proxy basic auth + rate limit ekleyin
