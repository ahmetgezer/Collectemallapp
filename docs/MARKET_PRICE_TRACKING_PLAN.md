# 💰 Fiyat & Market Takip Sistemi

## Genel Bakış

eBay/yerel pazar fiyat izleme + fiyat düşüş notifications + watchlist + otomatik FX

## Features

### 1. eBay API Entegrasyonu

- Finding API: Item search
- Shopping API: Product details
- Real-time price tracking
- Historical price data

### 2. Yerel Pazar İzleme

- Sahibinden.com scraper (optional)
- Manuel price entry
- Community-driven pricing

### 3. Price Alerts

- Price drop notifications
- Target price reached
- Market average changes
- Watchlist updates

### 4. Otomatik Kur Güncelleme

- Mevcut FX sistemini genişlet
- Multiple currency support
- Historical exchange rates
- Auto-convert on display

## Technical Architecture

### Dependencies

```json
{
  "axios": "^1.7.0",
  "expo-notifications": "~0.28.0",
  "react-native-background-fetch": "^4.2.0",
  "cheerio": "^1.0.0" // For web scraping
}
```

### eBay API Integration

```javascript
// src/services/ebayService.js
import axios from 'axios';

const EBAY_APP_ID = process.env.EBAY_APP_ID;
const EBAY_FINDING_API = 'https://svcs.ebay.com/services/search/FindingService/v1';

export const searchEbayPrices = async (query, category = 'comics') => {
  const params = {
    'OPERATION-NAME': 'findItemsAdvanced',
    'SERVICE-VERSION': '1.0.0',
    'SECURITY-APPNAME': EBAY_APP_ID,
    'RESPONSE-DATA-FORMAT': 'JSON',
    keywords: query,
    categoryId: getCategoryId(category),
    sortOrder: 'PricePlusShippingLowest',
    'paginationInput.entriesPerPage': 20,
  };

  const response = await axios.get(EBAY_FINDING_API, { params });
  return parseEbayResponse(response.data);
};

const parseEbayResponse = (data) => {
  const items = data.findItemsAdvancedResponse[0].searchResult[0].item || [];

  return items.map((item) => ({
    title: item.title[0],
    price: parseFloat(item.sellingStatus[0].currentPrice[0].__value__),
    currency: item.sellingStatus[0].currentPrice[0]['@currencyId'],
    url: item.viewItemURL[0],
    imageUrl: item.galleryURL?.[0],
    condition: item.condition?.[0].conditionDisplayName?.[0],
    listingType: item.listingInfo[0].listingType[0],
    endTime: item.listingInfo[0].endTime[0],
  }));
};

const getCategoryId = (type) => {
  const categories = {
    comics: '63', // Comic Books category
    figures: '246', // Action Figures
    modelcars: '222', // Diecast & Toy Vehicles
  };
  return categories[type] || '63';
};
```

### Market Price Store

```javascript
// src/store/slices/marketPriceSlice.js
{
  watchlist: [
    {
      id: 'uuid',
      itemId: 'comic-123', // Reference to collection item
      itemType: 'comic',
      query: 'Amazing Spider-Man #1',
      targetPrice: 5000, // TRY
      currentMarketPrice: 6500,
      priceHistory: [
        { date: ISO8601, price: 6800, source: 'ebay' },
        { date: ISO8601, price: 6500, source: 'ebay' }
      ],
      lastChecked: ISO8601,
      alertEnabled: true,
      source: 'ebay' | 'manual' | 'sahibinden'
    }
  ],
  marketData: {
    'comic-123': {
      averagePrice: 6500,
      lowestPrice: 5800,
      highestPrice: 7200,
      listings: [...], // Recent eBay listings
      lastUpdate: ISO8601
    }
  },
  notifications: [
    {
      id: 'uuid',
      itemId: 'comic-123',
      type: 'PRICE_DROP' | 'TARGET_REACHED' | 'NEW_LISTING',
      message: 'Spider-Man #1 fiyatı %10 düştü!',
      oldPrice: 6800,
      newPrice: 6500,
      timestamp: ISO8601,
      read: false
    }
  ]
}
```

### Background Price Checker

```javascript
// src/services/backgroundPriceChecker.js
import BackgroundFetch from 'react-native-background-fetch';
import { useMarketPriceStore } from '../store/slices/marketPriceSlice';
import { sendPriceNotification } from './notificationService';

export const initBackgroundPriceCheck = async () => {
  await BackgroundFetch.configure(
    {
      minimumFetchInterval: 60, // 1 hour
      stopOnTerminate: false,
      startOnBoot: true,
      enableHeadless: true,
    },
    async (taskId) => {
      console.log('[BackgroundFetch] Checking prices...');

      const { watchlist, updateMarketPrice } = useMarketPriceStore.getState();

      for (const item of watchlist) {
        if (!item.alertEnabled) continue;

        try {
          const prices = await searchEbayPrices(item.query, item.itemType);
          const avgPrice = calculateAverage(prices.map((p) => p.price));

          // Price drop detection
          if (avgPrice < item.currentMarketPrice * 0.9) {
            // 10% drop
            await sendPriceNotification({
              title: 'Fiyat Düştü! 📉',
              body: `${item.query} fiyatı %${Math.round((1 - avgPrice / item.currentMarketPrice) * 100)} düştü`,
              data: { itemId: item.itemId, type: 'PRICE_DROP' },
            });
          }

          // Target price reached
          if (avgPrice <= item.targetPrice) {
            await sendPriceNotification({
              title: 'Hedef Fiyata Ulaşıldı! 🎯',
              body: `${item.query} hedef fiyatınıza ulaştı: ${avgPrice}₺`,
              data: { itemId: item.itemId, type: 'TARGET_REACHED' },
            });
          }

          // Update store
          updateMarketPrice(item.id, avgPrice, prices);
        } catch (error) {
          console.error('[PriceCheck] Error:', error);
        }
      }

      BackgroundFetch.finish(taskId);
    },
    (taskId) => {
      console.log('[BackgroundFetch] TIMEOUT:', taskId);
      BackgroundFetch.finish(taskId);
    }
  );
};
```

### Currency Service Enhancement

```javascript
// src/services/currencyService.js (extend existing)
const FX_CACHE_DURATION = 6 * 60 * 60 * 1000; // 6 hours
const FX_API = 'https://api.exchangerate-api.com/v4/latest/TRY';

export const updateExchangeRates = async () => {
  try {
    const response = await axios.get(FX_API);
    const rates = response.data.rates;

    await storage.set('fx.rates', {
      USD: 1 / rates.USD,
      EUR: 1 / rates.EUR,
      GBP: 1 / rates.GBP,
      TRY: 1,
      lastUpdate: Date.now(),
    });

    return rates;
  } catch (error) {
    console.error('FX update error:', error);
    return getCachedRates();
  }
};

export const convertPrice = (amount, fromCurrency, toCurrency, rates) => {
  if (fromCurrency === toCurrency) return amount;

  // Convert to TRY first, then to target
  const inTRY = amount * rates[fromCurrency];
  return inTRY / rates[toCurrency];
};

// Auto-update every 6 hours
export const startAutoFXUpdate = () => {
  setInterval(updateExchangeRates, FX_CACHE_DURATION);
};
```

## UI Components

### Market Price Widget (Detail Screen)

```jsx
// src/components/MarketPriceWidget.js
import { useMarketPriceStore } from '../store/slices/marketPriceSlice';

export const MarketPriceWidget = ({ item }) => {
  const { marketData, addToWatchlist, removeFromWatchlist } = useMarketPriceStore();
  const data = marketData[item.id];
  const [loading, setLoading] = useState(false);

  const fetchPrices = async () => {
    setLoading(true);
    const prices = await searchEbayPrices(item.title, item.type);
    // Update store...
    setLoading(false);
  };

  if (!data) {
    return (
      <View style={styles.widget}>
        <Text>Pazar Fiyatı</Text>
        <Pressable onPress={fetchPrices}>
          <Text style={styles.fetchBtn}>{loading ? 'Yükleniyor...' : 'Fiyatları Kontrol Et'}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.widget}>
      <View style={styles.header}>
        <Text style={styles.title}>eBay Pazar Fiyatı</Text>
        <Pressable onPress={fetchPrices}>
          <Feather name="refresh-cw" size={16} />
        </Pressable>
      </View>

      <View style={styles.priceRow}>
        <View style={styles.priceCard}>
          <Text style={styles.label}>Ortalama</Text>
          <Text style={styles.price}>{data.averagePrice}₺</Text>
        </View>
        <View style={styles.priceCard}>
          <Text style={styles.label}>En Düşük</Text>
          <Text style={styles.price}>{data.lowestPrice}₺</Text>
        </View>
        <View style={styles.priceCard}>
          <Text style={styles.label}>En Yüksek</Text>
          <Text style={styles.price}>{data.highestPrice}₺</Text>
        </View>
      </View>

      {/* Price Comparison */}
      <View style={styles.comparison}>
        <Text style={styles.label}>Sizin Fiyatınız</Text>
        <Text style={styles.yourPrice}>{item.price}₺</Text>
        {item.price < data.averagePrice && (
          <Text style={styles.goodDeal}>
            ✅ Pazar ortalamasından %{Math.round((1 - item.price / data.averagePrice) * 100)} ucuz
          </Text>
        )}
      </View>

      {/* Watchlist Toggle */}
      <Pressable style={styles.watchlistBtn} onPress={() => addToWatchlist(item)}>
        <Feather name="eye" size={16} />
        <Text>İzleme Listesine Ekle</Text>
      </Pressable>

      {/* Recent Listings */}
      <Text style={styles.listingsTitle}>Son İlanlar</Text>
      <FlatList
        data={data.listings.slice(0, 3)}
        horizontal
        renderItem={({ item: listing }) => (
          <Pressable style={styles.listing} onPress={() => Linking.openURL(listing.url)}>
            <Image source={{ uri: listing.imageUrl }} style={styles.listingImg} />
            <Text style={styles.listingPrice}>{listing.price}$</Text>
          </Pressable>
        )}
      />
    </View>
  );
};
```

### Price Alert Settings Modal

```jsx
// src/components/PriceAlertModal.js
<Modal visible={visible}>
  <View style={styles.container}>
    <Text style={styles.title}>Fiyat Uyarısı Ayarla</Text>

    <Text style={styles.label}>Hedef Fiyat</Text>
    <TextInput
      style={styles.input}
      placeholder="5000"
      keyboardType="numeric"
      value={targetPrice}
      onChangeText={setTargetPrice}
    />

    <Text style={styles.label}>Kontrol Sıklığı</Text>
    <Picker selectedValue={checkInterval} onValueChange={setCheckInterval}>
      <Picker.Item label="Her Saat" value="1h" />
      <Picker.Item label="Her 6 Saat" value="6h" />
      <Picker.Item label="Günlük" value="24h" />
    </Picker>

    <View style={styles.row}>
      <Text>Bildirim Gönder</Text>
      <Switch value={notifyEnabled} onValueChange={setNotifyEnabled} />
    </View>

    <View style={styles.alertTypes}>
      <Text style={styles.subtitle}>Hangi Durumlarda Uyar?</Text>
      <Checkbox label="Fiyat %10 düştüğünde" checked={alertOnDrop} />
      <Checkbox label="Hedef fiyata ulaştığında" checked={alertOnTarget} />
      <Checkbox label="Yeni ilan eklendiğinde" checked={alertOnNew} />
    </View>

    <View style={styles.actions}>
      <Button title="Kaydet" onPress={saveAlert} />
      <Button title="İptal" onPress={onClose} />
    </View>
  </View>
</Modal>
```

### Watchlist Screen

```jsx
// src/screens/WatchlistScreen.js
<View style={styles.container}>
  <Text style={styles.title}>Fiyat İzleme Listesi</Text>

  <FlatList
    data={watchlist}
    renderItem={({ item }) => (
      <View style={styles.watchItem}>
        <View style={styles.info}>
          <Text style={styles.itemName}>{item.query}</Text>
          <Text style={styles.currentPrice}>Mevcut: {item.currentMarketPrice}₺</Text>
          <Text style={styles.targetPrice}>Hedef: {item.targetPrice}₺</Text>
        </View>

        {/* Price Trend */}
        <View style={styles.trend}>
          {item.priceHistory.length > 1 && (
            <SparklineChart data={item.priceHistory.map((h) => h.price)} height={40} width={80} />
          )}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable onPress={() => editAlert(item)}>
            <Feather name="edit" size={16} />
          </Pressable>
          <Pressable onPress={() => removeFromWatchlist(item.id)}>
            <Feather name="trash-2" size={16} />
          </Pressable>
        </View>
      </View>
    )}
    ListEmptyComponent={
      <View style={styles.empty}>
        <Feather name="eye-off" size={48} color="gray" />
        <Text>İzleme listesi boş</Text>
        <Text>Ürün detay sayfasından ekleyebilirsiniz</Text>
      </View>
    }
  />
</View>
```

## Implementation Plan

### Phase 1: eBay API Setup

- [ ] eBay Developer account
- [ ] API keys & credentials
- [ ] ebayService.js implement
- [ ] Test API calls
- **1 gün**

### Phase 2: Market Price Store

- [ ] marketPriceSlice.js create
- [ ] CRUD operations
- [ ] Price history management
- [ ] Notification model
- **1 gün**

### Phase 3: Background Price Checker

- [ ] react-native-background-fetch setup
- [ ] Price check logic
- [ ] Notification triggers
- [ ] Error handling & retry
- **2 gün**

### Phase 4: UI Components

- [ ] MarketPriceWidget
- [ ] PriceAlertModal
- [ ] WatchlistScreen
- [ ] Price trend charts
- **2 gün**

### Phase 5: FX Enhancement

- [ ] Auto-update mechanism
- [ ] Historical rates storage
- [ ] Multi-currency display
- [ ] Conversion utils
- **1 gün**

### Phase 6: Testing & Polish

- [ ] API integration tests
- [ ] Background job testing
- [ ] Notification testing
- [ ] Performance optimization
- **1 gün**

**Total: ~8 iş günü**

## Success Metrics

- Price check accuracy > 95%
- Background fetch reliability > 90%
- Notification delivery rate > 95%
- User watchlist engagement > 40%

## Edge Cases

- eBay API rate limits (5000 calls/day)
- Network timeout handling
- Invalid/discontinued items
- Currency conversion errors
- Background fetch limits (iOS)

## Future Enhancements

- Multiple marketplace support (Amazon, Etsy)
- AI price prediction
- Investment value tracking
- Portfolio performance analytics
- Community price database
