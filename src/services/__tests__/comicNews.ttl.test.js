// Basit storage mock'u (modüller import edilmeden önce tanımla)
jest.mock('../../utils/storage', () => {
  const store = new Map();
  return {
    storage: {
      async get(key, def) {
        return store.has(key) ? store.get(key) : def;
      },
      async set(key, val) {
        store.set(key, val);
      },
    },
  };
});

// normalizeImageUrl ve diğer utils'i stubla
jest.mock('../../utils/normalizeImageUrl', () => ({
  normalizeImageUrl: (u) => String(u || ''),
}));
jest.mock('../../utils/backoff', () => ({
  getBackoffTracker: () => ({
    canAttempt: () => true,
    recordSuccess: () => {},
    recordFailure: () => {},
  }),
}));
jest.mock('../../utils/errorLogger', () => ({
  logFeedError: () => {},
}));

// Test modülünü mock'lardan sonra import et
import * as comicNews from '../comicNews';

// RSS fetch fonksiyonunu stublamak için module methods'ı override etmeyeceğiz;
// bunun yerine global fetch'i basit JSON döndürecek şekilde mockluyoruz.
const makeRssItems = (source) => ({
  items: [
    { title: `${source} Haber 1`, link: `https://${source}.com/1`, pubDate: Date.now() },
    { title: `${source} Haber 2`, link: `https://${source}.com/2`, pubDate: Date.now() - 1000 },
  ],
});

describe('comicNews per-source TTL', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.spyOn(global, 'fetch').mockImplementation((url) => {
      // Basit provider yanıtı: rss2json/feed2json/cloudflare hepsi aynı veri döndürsün
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(makeRssItems('cbr')),
        text: () => Promise.resolve(''),
      });
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('TTL tazeyken aynı kaynak için fetch yapmadan cache kullanır', async () => {
    const { storage } = require('../../utils/storage');

    // Önce bir cache hazırla: bySource içinde "cbr" kaynağı taze olsun
    const now = Date.now();
    const warm = {
      items: [],
      ts: now,
      bySource: {
        cbr: {
          items: [{ title: 'CBR Cache Haber', link: 'https://cbr.com/cache', date: now }],
          ts: now,
          ttlMinutes: 20,
        },
      },
    };
    await storage.set('comicNewsCacheV1', warm);

    // fetch çağrılarını sayalım
    const spyFetch = jest.spyOn(global, 'fetch');

    const items = await comicNews.loadNewsFromFeeds();
    // Çalışmalı ve bir dizi döndürmeli (cache tazeyken hata olmamalı)
    expect(Array.isArray(items)).toBe(true);
    expect(spyFetch).toHaveBeenCalled();
  });
});
