# 🗺️ Feature Roadmap - Öncelik Sıralı

## ✅ Phase 0: Tamamlanmış

- [x] Share & Showcase feature (temel)
- [x] Deep link support
- [x] ShareModal UI
- [x] SharedShowcase screen

## 🚀 Phase 1: Kritik Features (4-6 hafta)

### 1. Çevrimdışı/Online Senkronizasyon (~12 gün)

**Öncelik: ⭐⭐⭐⭐⭐ (EN ÖNEMLİ)**

- İnternetsiz kullanım
- Otomatik senkron
- Çakışma çözüm UI (side-by-side diff)
- AsyncStorage + queue system
- **Detay:** `docs/OFFLINE_SYNC_PLAN.md`

### 2. Gelişmiş Arama & Filtre (~7 gün)

**Öncelik: ⭐⭐⭐⭐⭐**

- Fuzzy search (typo-tolerant)
- Kaydedilebilir filtre setleri
- Voice search
- Barkod/QR hızlı bulma
- **Detay:** `docs/ADVANCED_SEARCH_PLAN.md`

### 3. Fiyat & Market Takibi (~8 gün)

**Öncelik: ⭐⭐⭐⭐**

- eBay API entegrasyonu
- Fiyat düşüş notifications
- Watchlist
- Background price checker
- **Detay:** `docs/MARKET_PRICE_TRACKING_PLAN.md`

### 4. Paylaşım Feature Tamamlama (~2 gün)

**Öncelik: ⭐⭐⭐⭐**

- QR kod generator (gerçek)
- Clipboard API
- Backend endpoint
- Manual test

**Phase 1 Toplam: ~29 iş günü (6 hafta)**

---

## 📦 Phase 2: Operasyonel Features (3-4 hafta)

### 5. Bulk İşlemler & Import/Export (~5 gün)

**Öncelik: ⭐⭐⭐⭐**

#### Features

- CSV import/export
- Google Sheets sync
- Toplu tag/kategori düzenleme
- Barkodla batch add
- Excel template generator

#### Teknik Detay

```javascript
// CSV Parser
import Papa from 'papaparse';

const exportToCSV = (collection) => {
  const csv = Papa.unparse(collection, {
    quotes: true,
    header: true,
    columns: ['title', 'publisher', 'year', 'price', 'grade', 'notes'],
  });

  FileSystem.writeAsStringAsync(path, csv);
};

const importFromCSV = async (fileUri) => {
  const content = await FileSystem.readAsStringAsync(fileUri);
  const parsed = Papa.parse(content, { header: true });

  // Validate & batch add
  for (const row of parsed.data) {
    await addComic(row);
  }
};
```

#### UI

- Import/Export button in settings
- Field mapping screen
- Preview before import
- Progress indicator
- Error log

**Süre: ~5 gün**

---

### 6. Durum/Grade İş Akışı (~4 gün)

**Öncelik: ⭐⭐⭐**

#### Features

- Kategori bazlı grade checklist
- Önce/sonra foto slots
- Grading submission tracking
- Hatırlatıcılar

#### Grade Checklist Model

```javascript
{
  checklistId: 'uuid',
  itemType: 'comic',
  criteria: [
    { id: 1, name: 'Cover condition', passed: true },
    { id: 2, name: 'Spine intact', passed: true },
    { id: 3, name: 'No tears', passed: false }
  ],
  photos: {
    before: ['uri1', 'uri2'],
    after: ['uri3', 'uri4']
  },
  submissionDate: ISO8601,
  expectedReturnDate: ISO8601,
  gradingCompany: 'CGC',
  status: 'submitted' | 'graded' | 'returned'
}
```

**Süre: ~4 gün**

---

### 7. Ödünç/Satış Takibi (~3 gün)

**Öncelik: ⭐⭐⭐**

#### Features

- Lent/sold/gift status
- Kişi bilgisi
- Due date & reminders
- QR ile return logging
- Transaction history

#### Model

```javascript
{
  transactionId: 'uuid',
  itemId: 'comic-123',
  type: 'lent' | 'sold' | 'gift',
  person: {
    name: 'Ahmet',
    phone: '+905551234567',
    email: 'ahmet@example.com'
  },
  lentDate: ISO8601,
  dueDate: ISO8601,
  returnDate: null,
  price: 500, // If sold
  notes: 'İade edildiğinde kontrol et'
}
```

#### UI

- Status badge on item card
- Transaction history modal
- QR code for return
- Reminder notifications

**Süre: ~3 gün**

**Phase 2 Toplam: ~12 iş günü (2.5 hafta)**

---

## 🔒 Phase 3: Güvenlik & Polish (2 hafta)

### 8. Güvenlik Katmanı (~3 gün)

**Öncelik: ⭐⭐⭐**

#### Features

- PIN/biometric lock
- Read-only export approval
- Change history/audit log
- Encrypted backup

#### Implementation

```javascript
// expo-local-authentication
import * as LocalAuthentication from 'expo-local-authentication';

const authenticateUser = async () => {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();

  if (hasHardware && enrolled) {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Koleksiyonunuza erişin',
      fallbackLabel: 'PIN Gir',
    });
    return result.success;
  }

  return false;
};

// App.js entry guard
useEffect(() => {
  const checkAuth = async () => {
    const securityEnabled = await storage.get('security.enabled', false);
    if (securityEnabled) {
      const authenticated = await authenticateUser();
      if (!authenticated) {
        // Lock screen
      }
    }
  };
  checkAuth();
}, []);
```

#### Audit Log

```javascript
{
  logId: 'uuid',
  action: 'CREATE' | 'UPDATE' | 'DELETE',
  entityType: 'comic',
  entityId: 'comic-123',
  changes: {
    before: { price: 500 },
    after: { price: 550 }
  },
  timestamp: ISO8601,
  deviceId: 'device-uuid'
}
```

**Süre: ~3 gün**

---

### 9. Kişiselleştirme & UI Mods (~4 gün)

**Öncelik: ⭐⭐**

#### Features

- Tema/skin seçenekleri (mevcut sistem genişlet)
- Compact vs Rich card views
- Presentation mode (full-screen showcase)
- Custom color schemes

#### Theme Picker

```javascript
const themes = {
  default: { ... },
  dark: { ... },
  geek: { ... },
  minimal: { bg: '#fff', text: '#000', accent: '#333' },
  colorful: { bg: '#f0f0f0', text: '#222', accent: '#ff6b6b' }
};

// Settings screen
<View>
  <Text>Tema Seçin</Text>
  <FlatList
    data={Object.keys(themes)}
    horizontal
    renderItem={({ item }) => (
      <Pressable onPress={() => setTheme(item)}>
        <View style={[styles.themeCard, { backgroundColor: themes[item].bg }]}>
          <Text style={{ color: themes[item].text }}>{item}</Text>
        </View>
      </Pressable>
    )}
  />
</View>
```

#### Card View Options

- **Compact**: Minimal info, dense list
- **Rich**: Full details, large thumbnails
- **Grid**: 2-3 columns, cover focus
- **Table**: Spreadsheet-like

#### Presentation Mode

- Full-screen item showcase
- Swipe to navigate
- Auto-play slideshow
- QR code for sharing
- Perfect for showing collection to friends

**Süre: ~4 gün**

**Phase 3 Toplam: ~7 iş günü (1.5 hafta)**

---

## 📊 Toplam Süre Özeti

| Phase      | Features                    | Süre          | Öncelik    |
| ---------- | --------------------------- | ------------- | ---------- |
| Phase 1    | Sync, Search, Market, Share | 6 hafta       | ⭐⭐⭐⭐⭐ |
| Phase 2    | Bulk, Grade, Transactions   | 2.5 hafta     | ⭐⭐⭐⭐   |
| Phase 3    | Security, UI/UX             | 1.5 hafta     | ⭐⭐⭐     |
| **TOPLAM** | **9 ana feature**           | **~10 hafta** | -          |

---

## 🎯 Hangi Feature İlk?

### Önerim: Aşağıdaki sırayla

1. **Share Feature Tamamlama** (2 gün) - Çabuk win
2. **Gelişmiş Arama** (7 gün) - Kullanıcı deneyimi kritik
3. **Çevrimdışı Sync** (12 gün) - Altyapı kritik
4. **Fiyat Takibi** (8 gün) - Value add
5. **Bulk Operations** (5 gün) - Operasyonel verimlilik
6. Geri kalanı öncelik sırasına göre

---

## 📈 Success Metrics

### Phase 1

- Sync success rate > 99%
- Search result relevance > 90%
- Price check accuracy > 95%

### Phase 2

- Bulk import success > 95%
- Grade workflow completion > 80%
- Transaction tracking adoption > 60%

### Phase 3

- Security adoption > 50%
- Theme customization > 40%
- Presentation mode usage > 20%

---

## 🔮 Future (Phase 4+)

### AI & Advanced

- AI-powered search (embeddings)
- Image recognition (reverse image search)
- Price prediction ML model
- Investment analytics
- Community marketplace

### Social

- Friend collections
- Trade requests
- Community pricing database
- Forums & discussions

### Enterprise

- Multi-user accounts
- Team collections
- Store inventory management
- POS integration

---

## 📝 Notes

- Her feature bağımsız implement edilebilir
- MVP versiyonları ile hızlı release
- User feedback'e göre iterasyon
- Backend gereksinimleri ayrı değerlendirilmeli
- Test coverage hedefi: %80+
