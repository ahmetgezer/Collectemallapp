Production-grade Hesap + Senkron - Test Checklist (TR, ASCII)

Hesap / Kimlik

- Kayit: Email+Sifre kaydi basarili mi?
- Giris: Email+Sifre girisi basarili mi?
- Google giris: Google ile giris basarili mi?
- Oturum kaliciligi: Uygulama kapanip acilinca login korunsun mu?
- Sifre sifirlama: Email gelir mi, link calisir mi?
- Cikis: Cikis sonrasi korunan ekranlara giris engelleniyor mu?
- Hesap silme: UI onayi, Firestore verileri siliniyor mu, tekrar giris engelleniyor mu?

Senkron / Cloud

- Ilk sync: Bulut bos ise cihaz -> bulut yaziliyor mu?
- Ilk sync: Bulut dolu ise bulut -> cihaz cekiliyor mu?
- Cakisma: Ayni item farkli cihazda degisirse last-write-wins calisiyor mu?
- Silme: Silinen item tombstone ile gizleniyor mu?
- Coklu koleksiyon: comics/figures/modelcars/wishlist hepsi sync oluyor mu?

Offline / Online

- Offline banner: Baglanti yokken uyarı gorunuyor mu?
- Offline ekleme: Yeni ekleme calisiyor mu?
- Offline duzenleme/silme: Engelleniyor mu?
- Online geri gelince: Sync otomatik basliyor mu (backoff icinde degilse)?

Hata Yonetimi

- Sync hatasi: Uyarı dogru mu?
- Backoff: Hata ust uste gelince geri sayim basliyor mu?
- Sessiz sync: Otomatik sync toast/alert cikarmiyor mu?

Performans

- Büyük liste: Scroll takilmasi yok mu?
- Skeleton: Yukleme sirasinda gorunuyor mu?

Guvenlik

- Farkli kullanici: Baska kullanicinin verisini okuyamiyor mu?
- Leaderboard: Sadece okuma var mi, yazma sadece kendi kaydi mi?

Dil / UI

- TR/EN: Dil degisimi tum ekranlarda dogru mu?
- Encoding: Turkce karakterler bozulmadan gorunuyor mu?
