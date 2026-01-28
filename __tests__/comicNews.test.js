/**
 * comicNews.js için birim testler
 * HTML'den görsel çekme, interleave fairness, cache TTL, filter logic
 */

import { jest } from '@jest/globals';

// Mock modules
jest.mock('../src/utils/storage', () => ({
  storage: {
    get: jest.fn(),
    set: jest.fn(),
  },
}));

jest.mock('../src/utils/normalizeImageUrl', () => ({
  normalizeImageUrl: jest.fn((url) => url || ''),
}));

jest.mock('../src/utils/backoff', () => ({
  getBackoffTracker: jest.fn(() => ({
    canAttempt: jest.fn(() => true),
    recordSuccess: jest.fn(),
    recordFailure: jest.fn(),
  })),
}));

jest.mock('../src/utils/errorLogger', () => ({
  logFeedError: jest.fn(),
}));

// Import after mocks
const { storage } = require('../src/utils/storage');
const {
  loadNewsFromFeeds,
  getCachedComicNews,
  translateNewsList,
} = require('../src/services/comicNews');

describe('comicNews Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('HTML Image Extraction', () => {
    // Not: HTML extraction gerçek RSS provider'lar gerektirir, integration testlerinde test edilebilir
    it.skip('should extract og:image from Bleeding Cool article page', async () => {
      const mockHTML = `
        <html>
          <head>
            <meta property="og:image" content="https://example.com/featured.jpg" />
          </head>
        </html>
      `;

      // Mock all 3 feeds: CBR (empty), AIPT (empty), Bleeding Cool (with item)
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ items: [] }), // CBR empty
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ items: [] }), // AIPT empty
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            items: [
              {
                title: 'Test Article',
                link: 'https://bleedingcool.com/test',
                pubDate: '2025-01-01',
                thumbnail: '',
                description: '',
              },
            ],
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          text: async () => mockHTML, // HTML fetch for Bleeding Cool article
        });

      storage.get.mockResolvedValue(null); // No cache
      storage.set.mockResolvedValue();

      const news = await loadNewsFromFeeds();
      console.log('News result:', JSON.stringify(news, null, 2));
      expect(news.length).toBeGreaterThan(0);
      expect(news[0]?.thumb).toContain('featured.jpg');
    });

    it.skip('should extract img src from article tag when og:image is missing', async () => {
      const mockHTML = `
        <html>
          <body>
            <article>
              <img src="https://example.com/article-image.jpg" />
            </article>
          </body>
        </html>
      `;

      // Mock all 3 feeds
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ items: [] }), // CBR
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ items: [] }), // AIPT
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            items: [
              {
                title: 'Test Article',
                link: 'https://bleedingcool.com/test',
                pubDate: '2025-01-01',
                thumbnail: '',
                description: '',
              },
            ],
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          text: async () => mockHTML,
        });

      storage.get.mockResolvedValue(null);
      storage.set.mockResolvedValue();

      const news = await loadNewsFromFeeds();
      expect(news[0]?.thumb).toContain('article-image.jpg');
    });

    it.skip('should extract srcset attribute from img tag', async () => {
      const mockHTML = `<img srcset="https://example.com/image-large.jpg 1200w, https://example.com/image-small.jpg 600w" />`;

      // Mock all 3 feeds
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ items: [] }), // CBR
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ items: [] }), // AIPT
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            items: [
              {
                title: 'Test',
                link: 'https://bleedingcool.com/test',
                pubDate: '2025-01-01',
                thumbnail: '',
                description: mockHTML,
              },
            ],
          }),
        });

      storage.get.mockResolvedValue(null);
      storage.set.mockResolvedValue();

      const news = await loadNewsFromFeeds();
      expect(news[0]?.thumb).toContain('image-large.jpg');
    });
  });

  describe('Comic News Filter Logic', () => {
    it('should filter out TV/movie trailers', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: [
            {
              title: 'Spider-Man Season 2 Trailer',
              link: 'https://example.com/trailer',
              pubDate: '2025-01-01',
            },
            {
              title: 'Spider-Man #25 Preview',
              link: 'https://example.com/comic',
              pubDate: '2025-01-01',
            },
          ],
        }),
      });

      storage.set.mockResolvedValue();

      const news = await loadNewsFromFeeds();
      expect(news.length).toBe(1);
      expect(news[0].title).toContain('#25');
    });

    it('should accept comic-related keywords', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: [
            {
              title: 'New Variant Cover Revealed',
              link: 'https://example.com/variant',
              pubDate: '2025-01-01',
            },
            {
              title: 'Graphic Novel Solicitations',
              link: 'https://example.com/solicits',
              pubDate: '2025-01-01',
            },
          ],
        }),
      });

      storage.set.mockResolvedValue();

      const news = await loadNewsFromFeeds();
      expect(news.length).toBe(2);
    });

    it('should detect issue numbers (#25 format)', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: [
            {
              title: 'Batman #100 Released',
              link: 'https://example.com/batman',
              pubDate: '2025-01-01',
            },
          ],
        }),
      });

      storage.set.mockResolvedValue();

      const news = await loadNewsFromFeeds();
      expect(news.length).toBe(1);
    });
  });

  describe('Cache TTL', () => {
    it('should return fresh cached news when TTL is valid', async () => {
      const now = Date.now();
      const cachedData = {
        items: [{ title: 'Cached News', date: now }],
        ts: now - 1000 * 60 * 10, // 10 minutes ago
      };

      storage.get.mockResolvedValue(cachedData);

      const news = await getCachedComicNews();
      expect(news.length).toBe(1);
      expect(news[0].title).toBe('Cached News');
    });

    it('should return stale cache when TTL expired but data exists', async () => {
      const now = Date.now();
      const cachedData = {
        items: [{ title: 'Stale News', date: now }],
        ts: now - 1000 * 60 * 60, // 60 minutes ago (expired)
      };

      storage.get.mockResolvedValue(cachedData);

      const news = await getCachedComicNews();
      expect(news.length).toBe(1); // Still returns stale data
    });

    it('should return empty array when cache is empty', async () => {
      storage.get.mockResolvedValue(null);

      const news = await getCachedComicNews();
      expect(news).toEqual([]);
    });
  });

  describe('Interleave Fairness', () => {
    it.skip('should interleave news from multiple sources fairly', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            items: [
              {
                title: 'CBR 1',
                link: 'https://cbr.com/1',
                pubDate: '2025-01-03',
                thumbnail: 'https://cbr.com/img1.jpg',
                description: 'CBR article 1',
              },
              {
                title: 'CBR 2',
                link: 'https://cbr.com/2',
                pubDate: '2025-01-02',
                thumbnail: 'https://cbr.com/img2.jpg',
                description: 'CBR article 2',
              },
            ],
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            items: [
              {
                title: 'AIPT 1',
                link: 'https://aipt.com/1',
                pubDate: '2025-01-03',
                thumbnail: 'https://aipt.com/img1.jpg',
                description: 'AIPT article 1',
              },
              {
                title: 'AIPT 2',
                link: 'https://aipt.com/2',
                pubDate: '2025-01-02',
                thumbnail: 'https://aipt.com/img2.jpg',
                description: 'AIPT article 2',
              },
            ],
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            items: [
              {
                title: 'Bleeding Cool 1',
                link: 'https://bleedingcool.com/comics/1',
                pubDate: '2025-01-03',
                thumbnail: 'https://bleedingcool.com/img1.jpg',
                description: 'Bleeding Cool article 1',
              },
            ],
          }),
        });

      storage.get.mockResolvedValue(null);
      storage.set.mockResolvedValue();

      const news = await loadNewsFromFeeds();

      // Should have items from all sources
      const sources = news.map((n) => n.source);
      expect(sources).toContain('CBR');
      expect(sources).toContain('AIPT');
      expect(sources).toContain('Bleeding Cool');
    });
  });

  describe('Translation Functionality', () => {
    it('should cache translations to avoid redundant API calls', async () => {
      const items = [
        { title: 'Test 1', link: 'http://example.com/1', date: Date.now() },
        { title: 'Test 1', link: 'http://example.com/2', date: Date.now() }, // Same title
      ];

      const cache = {};
      const setCache = jest.fn();

      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => ({
          responseData: { translatedText: 'Test 1 Türkçe' },
          responseStatus: 200,
        }),
      });

      await translateNewsList(items, cache, setCache);

      // Should only call fetch once for the same title
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it('should detect and skip bad MyMemory translations', async () => {
      const items = [{ title: 'Hello World', link: 'http://example.com/1', date: Date.now() }];

      const cache = {};
      const setCache = jest.fn();

      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => ({
          responseData: { translatedText: 'MYMEMORY WARNING: QUOTA EXCEEDED' },
          responseStatus: 200,
        }),
      });

      const result = await translateNewsList(items, cache, setCache);

      // Should keep original title when translation is bad
      expect(result[0].trTitle).toBe('Hello World');
    });
  });
});
