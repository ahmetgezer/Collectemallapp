# 🔍 Smart Duplicate Detection - Özellik Dökümanı

## Özet

**Smart Duplicate Detection**, kullanıcı yeni bir ürün eklemek istediğinde, koleksiyonunda benzer ürün olup olmadığını otomatik olarak kontrol eder. Benzer ürün bulunursa, modal göstererek birleştirme seçeneği sunfir.

---

## Özellikler

### 1. **Otomatik Kopya Tespit** 🔍

Yeni ürün eklenirken, mevcut koleksiyondaki benzer ürünleri anında bulur.

### 2. **Benzerlik Skoru** 📊

Her kopyalanmış ürün için benzerlik yüzdesi hesaplanır:

- **90%+**: Çok yüksek benzerlik (yeşil)
- **70-89%**: Orta benzerlik (sarı)
- **<70%**: Düşük benzerlik (kırmızı)

### 3. **Akıllı Birleştirme** 🔗

Seçilirse, her iki ürünün de bilgileri birleştirilir:

- Resim: Daha iyi olandan alınır
- Bilgiler: Boş alanlar doldurulur
- Etiketler: Tüm etiketler birleştirilir
- Aktivite: Tüm işlemler kaydedilir

### 4. **Kullanıcı Kontrollü** 👤

Tamamen isteğe bağlı - kullanıcı birleştirmeyi reddetme hakkına sahiptir.

---

## Nasıl Çalışır?

### Adım 1: Yeni Ürün Ekleme

Kullanıcı "Çizgi Roman Ekle" butonuna tıklar ve form doldurur.

### Adım 2: Otomatik Kontrol

`getSuggestedMerges()` fonksiyonu:

1. Yeni ürün için unique key oluşturur
2. Mevcut koleksyonda aynı key'li ürünleri arar
3. Her eşleşme için benzerlik skorunu hesaplar

### Adım 3: Modal Gösterme

Eğer kopyalar bulunursa:

```
⚠️ KOPYASI BULUNDU
━━━━━━━━━━━━━━━━━
➕ Yeni Ürün:
  - The Amazing Spider-Man #1
  - Stan Lee

🔍 Benzer Ürünler:
  1. The Amazing Spider-Man #1 (95% ⭐ Green)
     → Birleştir
```

### Adım 4: Kullanıcı Seçimi

**A) Birleştir**

- Modal'da "Birleştir" butonuna tıkla
- Sistemconfirm sorusu göster
- İkisini birleştir (daha zengin veri koru)

**B) Yok, Devam Et**

- Her iki ürün ayrı tutulur
- Yeni ürün koleksiyona eklenir

---

## Teknik Detaylar

### Benzerlik Hesabı

```javascript
// Fields checked:
// Comics: title, seriesName, issueNumber, author, isbn
// Figures: name, brand, series, character
// Model Cars: name, brand, series

const similarity = (matchedFields / totalFields) * 100
+ image bonus (if same image)
```

### Örnek:

```
New: "The Amazing Spider-Man #1" by Stan Lee
Existing: "The Amazing Spider-Man #1" by Stan Lee

Fields:
- title: ✓ Match (100%)
- seriesName: ✓ Match
- issueNumber: ✓ Match
- author: ✓ Match
- isbn: ✗ Different

Score: 4/5 fields = 80% match
```

---

## Eğer Birleştirilirse

```
BEFORE:
[
  { id: "1", title: "Spider-Man #1", author: "Stan Lee", images: ["cover.jpg"] },
  { id: "2", title: "Spider-Man #1", author: "Stan Lee", images: [] } ← NEW
]

AFTER (Merged):
[
  {
    id: "1",
    title: "Spider-Man #1",
    author: "Stan Lee",
    images: ["cover.jpg"],
    activity: [
      { action: "merged", with: "id_2", ts: 1733800000 }
    ]
  }
]
```

---

## Eğer Yok, Devam Et

```
BEFORE:
[
  { id: "1", title: "Spider-Man #1", author: "Stan Lee" }
]

AFTER (Both kept):
[
  { id: "1", title: "Spider-Man #1", author: "Stan Lee" },
  { id: "1733792000000", title: "Spider-Man #1", author: "Stan Lee" }
]
```

---

## Kullanıcı Arayüzü

### SmartDuplicateModal Bileşeni

```
┌─────────────────────────────────┐
│   ⚠️ KOPYASI BULUNDU            │
├─────────────────────────────────┤
│ Bu ürüne benzer öğeler          │
│ koleksiyonunuzda var.           │
│ Birleştirmek ister misiniz?     │
├─────────────────────────────────┤
│ ➕ YENİ ÜRÜN                     │
│ [cover] Spider-Man #1           │
│         Stan Lee                │
├─────────────────────────────────┤
│ 🔍 BENZERÜRÜNler                │
│ ┌─────────────────────────────┐ │
│ │ 95% ⭐                       │ │
│ │ [cover] Spider-Man #1       │ │
│ │         Stan Lee            │ │
│ │ → Birleştir                 │ │
│ └─────────────────────────────┘ │
├─────────────────────────────────┤
│ [Yok, Devam Et] [Kapat]         │
└─────────────────────────────────┘
```

---

## Ayarlar

Similarity threshold şu anda **75%** olarak ayarlanmış.
Bunu değiştirmek için `App.js`'de:

```javascript
// App.js - ComicForm onSave
const duplicates = getSuggestedMerges(
  newComic,
  ensureArray(collection),
  'comics',
  75 // ← Bu değeri değiştir (60-90 arası ideal)
);
```

- **60%**: Daha fazla benzer ürün göster (yanlış pozitif risiko)
- **75%**: Dengeli (tavsiye edilen)
- **90%**: Sadece çok kesin eşleşmeleri göster

---

## Test Senaryoları

### Test 1: Tam Kopyalama

**Veri:**

```
Existing: "The Amazing Spider-Man #1" (Stan Lee)
New: "The Amazing Spider-Man #1" (Stan Lee)
```

**Beklenen:** Modal gösterilir, %90+ benzerlik

### Test 2: Kısmi Eşleşme

**Veri:**

```
Existing: "Spider-Man #1" (Stan Lee, 1963)
New: "Spider-Man #1" (Stan Lee, 1973)
```

**Beklenen:** Modal gösterilir, %70+ benzerlik (yıl farklı)

### Test 3: Farklı Ürün

**Veri:**

```
Existing: "Batman #1" (Bob Kane)
New: "Spider-Man #1" (Stan Lee)
```

**Beklenen:** Modal gösterilmez

---

## Gelecek Geliştirmeler

- [ ] Figures için Smart Duplicate Detection
- [ ] Model Cars için Smart Duplicate Detection
- [ ] Threshold ayarını kullanıcı ayarlarından değiştir
- [ ] Benzerlik hesabında daha fazla alan kontrol et
- [ ] Birleştirme öncesi manual review
- [ ] Undo/revert merge

---

## API Reference

### `getSuggestedMerges(newItem, existingList, type, threshold)`

Önerilen birleştirmeleri döndür.

**Parametreler:**

- `newItem` (Object): Yeni ürün verisi
- `existingList` (Array): Mevcut koleksiyon
- `type` (String): 'comics', 'figures', 'modelcars'
- `threshold` (Number): Benzerlik eşiği (0-100)

**Dönüş:**

```javascript
[
  {
    existingItem: { id: "1", ... },
    similarity: 95,
    mergedResult: { id: "1", ...merged data... }
  }
]
```

### `mergeItems(items)`

Ürünleri birleştir (daha zengin olanı base al).

### `calculateSimilarity(item1, item2, type)`

İki ürün arasındaki benzerliği hesapla (0-100).

---

**Geliştirme Tarihi:** Aralık 2025  
**Sürüm:** 1.0  
**Durum:** ✅ Canlı (Comics için)
