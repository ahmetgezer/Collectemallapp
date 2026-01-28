# 🏗️ CELAPP - Modular Architecture Migration

## 📋 Özet

CELAPP, koleksiyon yönetimi için geliştirilmiş bir React Native uygulamasıdır. Bu dokümantasyon, uygulamanın **monolitik yapıdan modüler mimariye** geçiş sürecini ve yeni mimarinin kullanımını açıklamaktadır.

## 🎯 Migrasyon Hedefleri

- ✅ 12,360 satırlık App.js'i modüler yapıya dönüştürme
- ✅ 90+ useState hook'unu merkezi state management'a taşıma
- ✅ Feature-based folder structure oluşturma
- ✅ Zustand ile global state management
- ✅ Backwards compatibility (mevcut kodu bozmadan)

## 📁 Yeni Folder Structure

```
src/
├── features/               # Feature-based modüller
│   ├── comics/            # Comics collection
│   │   ├── components/    # Comics'e özel componentler
│   │   └── hooks/         # useComics, useComicsFilters vb.
│   ├── figures/           # Action figures collection
│   │   ├── components/    # Figures'a özel componentler
│   │   └── hooks/         # useFigures, useFiguresFilters vb.
│   └── modelcars/         # Model cars collection
│       ├── components/    # Model cars'a özel componentler
│       └── hooks/         # useModelCars, useModelCarsFilters vb.
│
├── store/                 # Global state management
│   ├── slices/           # Zustand store slices
│   │   ├── comicsSlice.js       # Comics state ve actions
│   │   ├── figuresSlice.js      # Figures state ve actions
│   │   ├── modelCarsSlice.js    # Model cars state ve actions
│   │   └── appSlice.js          # Global app state
│   └── index.js          # Store exports ve hydration
│
└── shared/               # Shared resources
    ├── components/       # Reusable components
    └── hooks/           # Shared custom hooks
```

## 🔧 Store Architecture

### Zustand Store Slices

Her domain için ayrı bir Zustand store slice oluşturuldu:

#### 1. Comics Store (`comicsSlice.js`)

```javascript
import { useComics, useComicsFavorites, useComicsFilters } from 'src/shared/hooks';

// Collection management
const { collection, addComic, updateComic, deleteComic } = useComics();

// Favorites
const { favorites, toggleFavorite, isFavorite } = useComicsFavorites();

// Filters
const { filters, setQuery, clearAllFilters } = useComicsFilters();
```

**State:**

- `collection[]` - Comic kitap koleksiyonu
- `favorites[]` - Favori comic ID'leri
- `selected` - Seçili comic ID
- `editingComic` - Düzenlenmekte olan comic
- 15+ filter field (query, favOnly, yearMin, yearMax, publisher, author, artist, category, format, condition, sortKey)
- UI state (view, viewMode, filtersOpen)

**Actions:**

- `addComic(comic)` - Yeni comic ekle
- `updateComic(id, updates)` - Comic güncelle
- `deleteComic(id)` - Comic sil
- `toggleFavorite(id)` - Favoriye ekle/çıkar
- `clearAllFilters()` - Tüm filtreleri temizle

#### 2. Figures Store (`figuresSlice.js`)

```javascript
import { useFigures, useFiguresFavorites, useFiguresFilters } from 'src/shared/hooks';

const { figures, addFigure, updateFigure, deleteFigure } = useFigures();
const { favorites, toggleFavorite } = useFiguresFavorites();
const { filters, setBrand, setLine, setSeries } = useFiguresFilters();
```

**State:**

- `figures[]` - Action figure koleksiyonu
- `favorites[]` - Favori figure ID'leri
- 11 filter field (brand, line, series, character, scale, material, category, condition, purchaseType, boxState, accessoryState)
- `showFigureSimilar` - Benzer figürler göster toggle

#### 3. Model Cars Store (`modelCarsSlice.js`)

```javascript
import { useModelCars, useModelCarScanner, useModelCarsFilters } from 'src/shared/hooks';

const { modelCars, addModelCar, updateModelCar } = useModelCars();
const { scannedCarData, setScannedCarData } = useModelCarScanner();
const { filters, setBrand, setSeries, setScale } = useModelCarsFilters();
```

**State:**

- `modelCars[]` - Model araba koleksiyonu
- `scannedCarData` - Barkod tarama sonucu
- 9 filter field (brand, series, scale, color, condition, purchaseType, packaging, yearMin, yearMax)
- `showModelCarSimilar` - Benzer arabalar göster toggle

#### 4. App Store (`appSlice.js`)

```javascript
import {
  useApp,
  useMenu,
  useGallery,
  useSettings,
  useCurrency,
  useNews,
  useWishlist,
} from 'src/shared/hooks';

// Global state
const { collectionType, view, locked, hydrated } = useApp();

// Menu
const { menuOpen, menuPage, setMenuOpen } = useMenu();

// Gallery
const { galleryOpen, galleryIndex, openGallery, closeGallery } = useGallery();

// Settings
const { showComicRecommendations, pinHash, pageSkin } = useSettings();

// Currency
const { fx, displayCcy, setDisplayCcy } = useCurrency();

// News
const { newsEnabled, newsAutoTR, cacheTranslation } = useNews();

// Wishlist
const { wishlist, addWish, updateWish, deleteWish } = useWishlist();
```

**State:**

- Global: `collectionType`, `view`, `locked`, `hydrated`
- Menu: `menuOpen`, `menuPage`, `searchOpen`
- Gallery: `galleryOpen`, `galleryIndex`, `galleryImages[]`
- Settings: `showComicRecommendations`, `showFigureRecommendations`, `showModelCarRecommendations`, `pinHash`, `pageSkin`
- Currency: `fx` (USDTRY, EURTRY, GBPTRY), `displayCcy`, `fxUpdatedAt`, `fxProvider`
- News: `newsEnabled`, `figNewsEnabled`, `modelCarsNewsEnabled`, `newsAutoTR`, `newsTRCache`
- Wishlist: `wishlist[]`, `editingWish`
- Snapshots: `snapshots[]`

## 🚀 Kullanım

### 1. Store Hydration (App.js'de)

```javascript
import { useEffect } from 'react';
import { hydrateAllStores } from './src/store';

function App() {
  useEffect(() => {
    // Tüm store'ları AsyncStorage'dan yükle
    hydrateAllStores().then(() => {
      console.log('✅ Store'lar yüklendi');
    });
  }, []);

  // ... rest of app
}
```

### 2. Component İçinde Hook Kullanımı

```javascript
import { useComics, useComicsFilters, useApp } from 'src/shared/hooks';

function ComicsList() {
  // Collection'ı al
  const { collection } = useComics();

  // Filtreleri al
  const { filters, setQuery, clearAllFilters } = useComicsFilters();

  // App state'i al
  const { collectionType } = useApp();

  return (
    <View>
      <TextInput value={filters.query} onChangeText={setQuery} placeholder="Ara..." />
      <FlatList data={collection} renderItem={({ item }) => <ComicCard comic={item} />} />
    </View>
  );
}
```

### 3. CRUD İşlemleri

```javascript
import { useComics } from 'src/shared/hooks';

function AddComicForm() {
  const { addComic } = useComics();

  const handleSave = () => {
    const newComic = {
      id: Date.now().toString(),
      title: 'Batman',
      publisher: 'DC',
      year: 2024,
      // ... diğer alanlar
    };

    addComic(newComic);
  };

  return <Button title="Kaydet" onPress={handleSave} />;
}
```

### 4. Favorites Yönetimi

```javascript
import { useComicsFavorites } from 'src/shared/hooks';

function ComicCard({ comic }) {
  const { isFavorite, toggleFavorite } = useComicsFavorites();

  return (
    <View>
      <Text>{comic.title}</Text>
      <TouchableOpacity onPress={() => toggleFavorite(comic.id)}>
        <Text>{isFavorite(comic.id) ? '❤️' : '🤍'}</Text>
      </TouchableOpacity>
    </View>
  );
}
```

## 🧪 Testing

### Store Test

Store'ların doğru çalıştığını test etmek için `StoreTest.js` component'i oluşturuldu:

```javascript
// index.js içinde
// STORE TEST MODE
import StoreTest from './StoreTest';
registerRootComponent(StoreTest);
```

Test component'i:

- ✅ Tüm store'ları hydrate eder
- ✅ Collection sayılarını gösterir
- ✅ Favorite sayılarını gösterir
- ✅ App state'i gösterir

## 📝 Migration Plan

### ✅ Phase 1: Infrastructure (TAMAMLANDI)

1. ✅ Feature-based folder structure oluşturuldu
2. ✅ Zustand kuruldu ve store slices oluşturuldu
3. ✅ Custom hooks oluşturuldu
4. ✅ Store test component'i oluşturuldu

### ⏳ Phase 2: Integration (DEVAM EDİYOR)

1. App.js'de store hydration ekle
2. Comics domain'ini store'a bağla
3. Figures domain'ini store'a bağla
4. Model Cars domain'ini store'a bağla
5. Global app state'i store'a bağla

### ⏳ Phase 3: Component Migration

1. Detail component'leri features/ klasörüne taşı
2. Form component'leri features/ klasörüne taşı
3. List component'leri features/ klasörüne taşı
4. Shared component'leri shared/ klasörüne taşı

### ⏳ Phase 4: Cleanup

1. App.js'den eski useState'leri kaldır
2. Props drilling'i temizle
3. ESLint hatalarını düzelt (128 error)
4. npm audit fix çalıştır

## 🔍 Key Benefits

### Önceki Yapı (Monolithic)

```javascript
// App.js - 12,360 satır
const [collection, setCollection] = useState([]);
const [favorites, setFavorites] = useState([]);
const [query, setQuery] = useState('');
// ... 90+ useState hook
```

### Yeni Yapı (Modular)

```javascript
// Temiz, organize, test edilebilir
const { collection, addComic } = useComics();
const { favorites, toggleFavorite } = useComicsFavorites();
const { filters, setQuery } = useComicsFilters();
```

**Avantajlar:**

1. 🎯 **Separation of Concerns** - Her domain kendi klasöründe
2. 📦 **Code Organization** - 12,360 satır yerine modüler yapı
3. 🔄 **Reusability** - Shared hooks ve components
4. 🧪 **Testability** - Her domain ayrı test edilebilir
5. 🚀 **Performance** - Shallow selectors ile gereksiz re-render önleme
6. 📚 **Maintainability** - Yeni özellik eklemek çok daha kolay
7. 💾 **Persistence** - AsyncStorage otomatik sync

## 🔗 Store <-> AsyncStorage Mapping

Her store slice kendi AsyncStorage key'lerini kullanır:

### Comics

- `collection` → comics collection
- `favorites` → comics favorites
- `ui.viewmode.comics` → view mode

### Figures

- `figures` → figures collection
- `favorites` → figures favorites
- `ui.viewmode.figures` → view mode

### Model Cars

- `model_cars` → model cars collection
- `favorites` → model cars favorites
- `ui.viewmode.modelcars` → view mode

### App

- `collectionType` → active collection
- `settings.pinHash` → PIN hash
- `settings.recommendations` → AI recommendation settings
- `fx` → currency rates
- `news.translation.cache` → translation cache
- `wishlist` → wishlist items
- `snapshots` → collection snapshots

## 📚 Next Steps

1. **Test Store Functionality**

   ```bash
   # index.js içinde StoreTest'i uncomment et
   npm start
   ```

2. **Integrate into App.js**

   ```javascript
   // App.js useEffect
   useEffect(() => {
     hydrateAllStores();
   }, []);
   ```

3. **Migrate First Component**
   - ComicsList component'ini seç
   - useState'leri custom hooks ile değiştir
   - Test et
   - Diğer component'lere geç

4. **Fix ESLint Errors**

   ```bash
   npm run lint --fix
   ```

5. **Create Backup**
   ```bash
   git add .
   git commit -m "feat: modular architecture with Zustand stores"
   git tag v3.0-modular-architecture
   ```

## 🎓 Learning Resources

- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [Feature-Sliced Design](https://feature-sliced.design/)
- [React Native Best Practices](https://reactnative.dev/docs/performance)

---

**Son Güncelleme:** 2024
**Versiyon:** v3.0-modular-architecture (in progress)
