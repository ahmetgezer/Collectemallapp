import { loadNewsFromFeeds } from '../comicNews';

// storage ve normalize mock
jest.mock('../../utils/storage', () => {
  const store = new Map();
  return {
    storage: {
      async get(k, d) {
        return store.has(k) ? store.get(k) : d;
      },
      async set(k, v) {
        store.set(k, v);
      },
    },
  };
});
jest.mock('../../utils/normalizeImageUrl', () => ({ normalizeImageUrl: (u) => String(u || '') }));
jest.mock('../../utils/backoff', () => ({
  getBackoffTracker: () => ({
    canAttempt: () => true,
    recordSuccess: () => {},
    recordFailure: () => {},
  }),
}));
jest.mock('../../utils/errorLogger', () => ({ logFeedError: () => {} }));

// global fetch: önce RSS JSON, sonra sayfa HTML (og:image)
const rssItems = {
  items: [
    {
      title: 'Bleeding Cool Comic Test',
      link: 'https://bleedingcool.com/test-article',
      pubDate: Date.now(),
      thumbnail: '',
    },
  ],
};

describe('comicNews image extraction via og:image', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.spyOn(global, 'fetch').mockImplementation((url) => {
      if (
        String(url).includes('api.json') ||
        String(url).includes('feed2json') ||
        String(url).includes('rss2json')
      ) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(rssItems),
          text: () => Promise.resolve(''),
        });
      }
      if (String(url).includes('bleedingcool.com/test-article')) {
        const html =
          '<html><head><meta property="og:image" content="https://img.bleedingcool.com/abc.jpg"/></head></html>';
        return Promise.resolve({ ok: true, text: () => Promise.resolve(html) });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(rssItems),
        text: () => Promise.resolve(''),
      });
    });
  });
  afterEach(() => jest.restoreAllMocks());

  it('extracts og:image when RSS thumbnail missing', async () => {
    const items = await loadNewsFromFeeds();
    const hasBleeding = items.find((it) => it.link.includes('bleedingcool.com/test-article'));
    expect(hasBleeding).toBeTruthy();
    expect(hasBleeding.thumb).toContain('bleedingcool.com');
  });
});
