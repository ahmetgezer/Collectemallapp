# 📅 Pull List & Release Calendar - Teknik Tasarım Dokümanı

## 🎯 Genel Bakış

Pull List ve Release Calendar, kullanıcıların haftalık/aylık çizgi roman çıkışlarını takip etmelerini ve favori serilerini önceden işaretlemelerini sağlar.

## 🏗️ Sistem Mimarisi

```
┌─────────────────┐
│  Marvel/DC API  │
│  Comic Vine API │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Release Service│  ← Haftalık veri çekme
│  (Caching)      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Pull List Store │  ← Zustand state
│ (AsyncStorage)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  UI Components  │
│  - Calendar     │
│  - Pull List    │
│  - Notifications│
└─────────────────┘
```

## 📊 Veri Modeli

### Pull List Item

```typescript
interface PullListItem {
  id: string;
  seriesTitle: string;
  publisher: string; // Marvel, DC, Image, etc.
  issueNumber: number;
  coverImage: string;
  releaseDate: string; // ISO 8601
  price: number;
  description: string;
  creators: string[]; // Writer, Artist
  isTracked: boolean; // Kullanıcı takip ediyor mu?
  isPurchased: boolean;
  notifyOnRelease: boolean;
  addedAt: number; // timestamp
}
```

### Release Calendar Data

```typescript
interface ReleaseCalendar {
  week: string; // "2025-W50"
  releases: PullListItem[];
  totalCount: number;
  fetchedAt: number;
}
```

### User Pull List

```typescript
interface UserPullList {
  trackedSeries: string[]; // Series IDs
  upcomingReleases: PullListItem[];
  purchasedItems: string[]; // Item IDs
  notificationSettings: {
    enabled: boolean;
    daysBefore: number; // Kaç gün önce bildirim (0 = release günü)
    time: string; // "09:00"
  };
}
```

## 🔌 API Entegrasyonu

### Seçenekler

#### 1. Marvel API (Resmi)

- **URL:** https://developer.marvel.com/
- **Rate Limit:** 3000 calls/day
- **장점:** Resmi, güvenilir, detaylı veri
- **Kısıt:** Sadece Marvel içeriği

#### 2. Comic Vine API (Geniş Kapsam)

- **URL:** https://comicvine.gamespot.com/api/
- **Rate Limit:** 200 calls/hour
- **장점:** Marvel, DC, Image, tüm yayıncılar
- **Kısıt:** Rate limit düşük, API key gerekli

#### 3. League of Comic Geeks API (Alternatif)

- **URL:** https://leagueofcomicgeeks.com/
- **장점:** Pull list odaklı, haftalık güncellemeler
- **Kısıt:** Resmi API yok, scraping gerekebilir

**Önerilen:** Comic Vine API (geniş kapsam) + Caching

### API Service Tasarımı

```javascript
// src/services/comicReleaseService.js

import axios from 'axios';
import { storage } from '../utils/storage';

const COMIC_VINE_API_KEY = process.env.COMIC_VINE_API_KEY;
const BASE_URL = 'https://comicvine.gamespot.com/api';
const CACHE_DURATION = 12 * 60 * 60 * 1000; // 12 saat

/**
 * Haftalık çıkışları al
 * @param {string} weekString - "2025-W50" formatında
 */
export const getWeeklyReleases = async (weekString) => {
  const cacheKey = `releases.${weekString}`;

  // Cache kontrolü
  const cached = await storage.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAt < CACHE_DURATION) {
    return cached.releases;
  }

  // API isteği
  try {
    const [year, week] = weekString.split('-W');
    const startDate = getWeekStartDate(parseInt(year), parseInt(week));
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);

    const response = await axios.get(`${BASE_URL}/issues/`, {
      params: {
        api_key: COMIC_VINE_API_KEY,
        format: 'json',
        filter: `cover_date:${startDate.toISOString().split('T')[0]}|${endDate.toISOString().split('T')[0]}`,
        field_list: 'id,name,issue_number,volume,cover_date,image,description',
        limit: 100,
      },
    });

    const releases = response.data.results.map(mapApiToModel);

    // Cache'e kaydet
    await storage.set(cacheKey, {
      releases,
      fetchedAt: Date.now(),
    });

    return releases;
  } catch (error) {
    console.error('Comic Vine API error:', error);
    throw error;
  }
};

/**
 * Belirli bir seriyi ara
 */
export const searchSeries = async (query) => {
  try {
    const response = await axios.get(`${BASE_URL}/search/`, {
      params: {
        api_key: COMIC_VINE_API_KEY,
        format: 'json',
        query: query,
        resources: 'volume',
        limit: 10,
      },
    });

    return response.data.results.map((series) => ({
      id: series.id,
      name: series.name,
      publisher: series.publisher?.name || 'Unknown',
      startYear: series.start_year,
      image: series.image?.medium_url,
      description: series.description,
    }));
  } catch (error) {
    console.error('Series search error:', error);
    return [];
  }
};

/**
 * API yanıtını uygulama modeline dönüştür
 */
const mapApiToModel = (apiItem) => ({
  id: `cv-${apiItem.id}`,
  seriesTitle: apiItem.volume?.name || 'Unknown Series',
  publisher: apiItem.volume?.publisher?.name || 'Unknown',
  issueNumber: apiItem.issue_number || 0,
  coverImage: apiItem.image?.medium_url || '',
  releaseDate: apiItem.cover_date,
  price: 0, // API'de yok, kullanıcı ekleyebilir
  description: apiItem.description || '',
  creators: [], // API'den ayrı istek gerekebilir
  isTracked: false,
  isPurchased: false,
  notifyOnRelease: false,
  addedAt: Date.now(),
});

/**
 * Haftanın başlangıç tarihini hesapla
 */
const getWeekStartDate = (year, week) => {
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dow = simple.getDay();
  const ISOweekStart = simple;
  if (dow <= 4) ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
  else ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
  return ISOweekStart;
};
```

## 🗄️ State Management (Zustand)

```javascript
// src/store/slices/pullListSlice.js

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const usePullListStore = create(
  persist(
    (set, get) => ({
      // State
      trackedSeries: [], // ["cv-12345", "cv-67890"]
      upcomingReleases: [],
      purchasedItems: [],
      notificationSettings: {
        enabled: true,
        daysBefore: 1,
        time: '09:00',
      },
      lastFetch: null,

      // Actions
      trackSeries: (seriesId) => {
        set((state) => ({
          trackedSeries: [...new Set([...state.trackedSeries, seriesId])],
        }));
      },

      untrackSeries: (seriesId) => {
        set((state) => ({
          trackedSeries: state.trackedSeries.filter((id) => id !== seriesId),
        }));
      },

      setUpcomingReleases: (releases) => {
        set({ upcomingReleases: releases, lastFetch: Date.now() });
      },

      markAsPurchased: (itemId) => {
        set((state) => ({
          purchasedItems: [...new Set([...state.purchasedItems, itemId])],
          upcomingReleases: state.upcomingReleases.map((item) =>
            item.id === itemId ? { ...item, isPurchased: true } : item
          ),
        }));
      },

      toggleNotification: (itemId) => {
        set((state) => ({
          upcomingReleases: state.upcomingReleases.map((item) =>
            item.id === itemId ? { ...item, notifyOnRelease: !item.notifyOnRelease } : item
          ),
        }));
      },

      updateNotificationSettings: (settings) => {
        set({ notificationSettings: { ...get().notificationSettings, ...settings } });
      },

      // Kullanıcının takip ettiği serilerin gelecek çıkışlarını filtrele
      getMyPullList: () => {
        const { trackedSeries, upcomingReleases } = get();
        return upcomingReleases.filter((release) =>
          trackedSeries.some((seriesId) => release.id.includes(seriesId))
        );
      },
    }),
    {
      name: 'pull-list-storage',
      storage: {
        getItem: async (name) => {
          const value = await AsyncStorage.getItem(name);
          return value ? JSON.parse(value) : null;
        },
        setItem: async (name, value) => {
          await AsyncStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: async (name) => {
          await AsyncStorage.removeItem(name);
        },
      },
    }
  )
);
```

## 🎨 UI Komponenti Tasarımı

### 1. Release Calendar Screen

```javascript
// src/screens/ReleaseCalendar.js

import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { getWeeklyReleases } from '../services/comicReleaseService';
import { usePullListStore } from '../store/slices/pullListSlice';
import ReleaseItem from '../components/ReleaseItem';

export default function ReleaseCalendar({ theme }) {
  const [releases, setReleases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState(getCurrentWeek());
  const [viewMode, setViewMode] = useState('week'); // 'week' | 'month'

  const trackedSeries = usePullListStore((state) => state.trackedSeries);

  useEffect(() => {
    loadReleases();
  }, [selectedWeek]);

  const loadReleases = async () => {
    setLoading(true);
    try {
      const data = await getWeeklyReleases(selectedWeek);
      setReleases(data);
    } catch (error) {
      Alert.alert('Hata', 'Çıkışlar yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const goToPreviousWeek = () => {
    const [year, week] = selectedWeek.split('-W').map(Number);
    const newWeek =
      week === 1 ? `${year - 1}-W52` : `${year}-W${String(week - 1).padStart(2, '0')}`;
    setSelectedWeek(newWeek);
  };

  const goToNextWeek = () => {
    const [year, week] = selectedWeek.split('-W').map(Number);
    const newWeek =
      week === 52 ? `${year + 1}-W01` : `${year}-W${String(week + 1).padStart(2, '0')}`;
    setSelectedWeek(newWeek);
  };

  const myPullList = releases.filter((release) =>
    trackedSeries.some((id) => release.id.includes(id))
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 16,
          borderBottomWidth: 1,
          borderBottomColor: theme.line,
        }}
      >
        <Pressable onPress={goToPreviousWeek}>
          <Feather name="chevron-left" size={24} color={theme.text} />
        </Pressable>

        <Text style={{ fontSize: 18, fontWeight: '700', color: theme.text }}>
          {formatWeekLabel(selectedWeek)}
        </Text>

        <Pressable onPress={goToNextWeek}>
          <Feather name="chevron-right" size={24} color={theme.text} />
        </Pressable>
      </View>

      {/* Stats */}
      <View
        style={{
          flexDirection: 'row',
          padding: 16,
          gap: 12,
          backgroundColor: theme.card,
        }}
      >
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontSize: 24, fontWeight: '700', color: theme.primary }}>
            {releases.length}
          </Text>
          <Text style={{ fontSize: 12, color: theme.sub }}>Toplam Çıkış</Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontSize: 24, fontWeight: '700', color: theme.accent }}>
            {myPullList.length}
          </Text>
          <Text style={{ fontSize: 12, color: theme.sub }}>Pull Listem</Text>
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={{ flexDirection: 'row', padding: 8, gap: 8 }}>
        <Pressable
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 8,
            backgroundColor: viewMode === 'all' ? theme.primary : theme.card,
            alignItems: 'center',
          }}
          onPress={() => setViewMode('all')}
        >
          <Text
            style={{
              color: viewMode === 'all' ? '#fff' : theme.text,
              fontWeight: '600',
            }}
          >
            Tüm Çıkışlar
          </Text>
        </Pressable>

        <Pressable
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 8,
            backgroundColor: viewMode === 'mine' ? theme.primary : theme.card,
            alignItems: 'center',
          }}
          onPress={() => setViewMode('mine')}
        >
          <Text
            style={{
              color: viewMode === 'mine' ? '#fff' : theme.text,
              fontWeight: '600',
            }}
          >
            Pull Listem
          </Text>
        </Pressable>
      </View>

      {/* List */}
      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : (
        <FlatList
          data={viewMode === 'mine' ? myPullList : releases}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ReleaseItem item={item} theme={theme} />}
          ListEmptyComponent={
            <View style={{ padding: 32, alignItems: 'center' }}>
              <Text style={{ color: theme.sub, fontSize: 14 }}>
                {viewMode === 'mine'
                  ? 'Pull listende henüz seri yok. Seriler ekle!'
                  : 'Bu hafta çıkış bulunamadı'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const getCurrentWeek = () => {
  const now = new Date();
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const weekNum = Math.ceil(((now - yearStart) / 86400000 + yearStart.getDay() + 1) / 7);
  return `${now.getFullYear()}-W${String(weekNum).padStart(2, '0')}`;
};

const formatWeekLabel = (weekString) => {
  const [year, week] = weekString.split('-W');
  return `${week}. Hafta ${year}`;
};
```

### 2. Release Item Component

```javascript
// src/components/ReleaseItem.js

import React from 'react';
import { View, Text, Image, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { usePullListStore } from '../store/slices/pullListSlice';

export default function ReleaseItem({ item, theme }) {
  const trackedSeries = usePullListStore((state) => state.trackedSeries);
  const trackSeries = usePullListStore((state) => state.trackSeries);
  const untrackSeries = usePullListStore((state) => state.untrackSeries);
  const markAsPurchased = usePullListStore((state) => state.markAsPurchased);

  const isTracked = trackedSeries.some((id) => item.id.includes(id));

  return (
    <Pressable
      style={{
        flexDirection: 'row',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.line,
        gap: 12,
      }}
    >
      {/* Cover */}
      <Image
        source={{ uri: item.coverImage }}
        style={{ width: 60, height: 90, borderRadius: 4 }}
        resizeMode="cover"
      />

      {/* Info */}
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 14, fontWeight: '700', color: theme.text }}>
          {item.seriesTitle} #{item.issueNumber}
        </Text>
        <Text style={{ fontSize: 12, color: theme.sub, marginTop: 2 }}>
          {item.publisher} • {new Date(item.releaseDate).toLocaleDateString('tr-TR')}
        </Text>
        {item.creators.length > 0 && (
          <Text style={{ fontSize: 11, color: theme.sub, marginTop: 4 }}>
            {item.creators.join(', ')}
          </Text>
        )}
        {item.price > 0 && (
          <Text style={{ fontSize: 12, fontWeight: '600', color: theme.accent, marginTop: 4 }}>
            ${item.price.toFixed(2)}
          </Text>
        )}
      </View>

      {/* Actions */}
      <View style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Pressable
          onPress={() => (isTracked ? untrackSeries(item.id) : trackSeries(item.id))}
          style={{
            padding: 8,
            borderRadius: 8,
            backgroundColor: isTracked ? theme.primary : theme.card,
          }}
        >
          <Feather
            name={isTracked ? 'star' : 'star'}
            size={18}
            color={isTracked ? '#fff' : theme.sub}
          />
        </Pressable>

        {isTracked && !item.isPurchased && (
          <Pressable
            onPress={() => markAsPurchased(item.id)}
            style={{
              padding: 8,
              borderRadius: 8,
              backgroundColor: theme.card,
            }}
          >
            <Feather name="check-circle" size={18} color={theme.sub} />
          </Pressable>
        )}

        {item.isPurchased && (
          <View
            style={{
              padding: 4,
              borderRadius: 4,
              backgroundColor: theme.success,
            }}
          >
            <Text style={{ fontSize: 10, color: '#fff', fontWeight: '600' }}>Alındı</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}
```

## 🔔 Notification Sistemi

```javascript
// src/services/releaseNotificationService.js

import * as Notifications from 'expo-notifications';
import { usePullListStore } from '../store/slices/pullListSlice';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Notification izinlerini iste
 */
export const requestNotificationPermissions = async () => {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
};

/**
 * Pull list için bildirimleri planla
 */
export const scheduleReleaseNotifications = async () => {
  const pullList = usePullListStore.getState().getMyPullList();
  const settings = usePullListStore.getState().notificationSettings;

  if (!settings.enabled) return;

  // Mevcut bildirimleri iptal et
  await Notifications.cancelAllScheduledNotificationsAsync();

  // Her bir release için bildirim oluştur
  for (const release of pullList) {
    if (!release.notifyOnRelease) continue;

    const releaseDate = new Date(release.releaseDate);
    const notifyDate = new Date(releaseDate);
    notifyDate.setDate(notifyDate.getDate() - settings.daysBefore);

    const [hours, minutes] = settings.time.split(':').map(Number);
    notifyDate.setHours(hours, minutes, 0);

    if (notifyDate > new Date()) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '📚 Yeni Çıkış!',
          body: `${release.seriesTitle} #${release.issueNumber} ${settings.daysBefore === 0 ? 'bugün' : `${settings.daysBefore} gün sonra`} çıkıyor!`,
          data: { releaseId: release.id },
        },
        trigger: notifyDate,
      });
    }
  }
};
```

## 📋 Implementation Checklist

### Phase 1: API & Data (2 gün)

- [ ] Comic Vine API key al
- [ ] `comicReleaseService.js` oluştur
- [ ] API yanıtlarını test et
- [ ] Cache mekanizması ekle
- [ ] Haftalık veri çekme fonksiyonları

### Phase 2: State Management (1 gün)

- [ ] `pullListSlice.js` oluştur
- [ ] Zustand store setup
- [ ] AsyncStorage persist
- [ ] Actions ve selectors

### Phase 3: UI Components (2 gün)

- [ ] `ReleaseCalendar.js` screen
- [ ] `ReleaseItem.js` component
- [ ] Hafta navigasyonu
- [ ] Filtreleme (All/Mine)
- [ ] Loading states

### Phase 4: Notifications (1 gün)

- [ ] Expo Notifications setup
- [ ] Permission handling
- [ ] Schedule logic
- [ ] Settings UI

### Phase 5: Integration & Polish (1 gün)

- [ ] App.js navigation entegrasyonu
- [ ] Bottom bar icon ekle
- [ ] Theme desteği
- [ ] Error handling
- [ ] Test ve bug fix

**Toplam: 7 iş günü**

## 🚀 Next Steps

1. Comic Vine API key başvurusu yap
2. `comicReleaseService.js` oluştur ve API testleri yap
3. Zustand store setup
4. Temel UI implementasyonu
5. Notification entegrasyonu

---

**Hazırlayan:** GitHub Copilot  
**Tarih:** 7 Aralık 2025
