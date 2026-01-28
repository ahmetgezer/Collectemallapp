/* ======= ├ç─░ZG─░ ROMAN HABERLER─░ ======= */

// Local storage cache (imports must be top-level first)
import { getBackoffTracker } from '../utils/backoff';
import { logFeedError } from '../utils/errorLogger';
import { normalizeImageUrl } from '../utils/normalizeImageUrl';
import { storage } from '../utils/storage';

// RSS feed kaynaklar─▒ (dinamik TTL ile)
const NEWS_FEEDS = [
  { id: 'cbr', name: 'CBR', url: 'https://www.cbr.com/feed/', ttlMinutes: 20 },
  {
    id: 'comicbook',
    name: 'ComicBook.com',
    url: 'https://www.comicbook.com/feed/',
    ttlMinutes: 15,
  },
  { id: 'aipt', name: 'AIPT', url: 'https://aiptcomics.com/feed/', ttlMinutes: 15 },
];
const CACHE_KEY = 'comicNewsCacheV1';
const TRANSLATION_CACHE_KEY = 'comicNewsTranslationCache';
const TRANSLATION_DAILY_LIMIT = 500;
const TRANSLATION_LIMIT_KEY = 'translationDailyCount';
const IMAGE_CACHE_KEY = 'comicNewsImageCacheV2';
const IMAGE_CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour
const PROVIDER_SCORE_KEY = 'rssProviderScores';
const ERROR_SAMPLE_RATE = 10; // Log only 1 in 10 errors
let errorCounter = 0;

// Progressive timeout ile fetch (ilk deneme k─▒sa, retry uzun)
async function fetchWithTimeout(url, { ms = 6000, attempt = 0 } = {}) {
  const ctrl = new AbortController();
  // Progressive timeout: 4s -> 7s -> 10s
  const timeoutMs = attempt === 0 ? 4000 : attempt === 1 ? 7000 : Math.min(ms, 10000);
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; CollectEmAll/1.0; +https://collectemall.app)',
      },
    });
    return r;
  } finally {
    clearTimeout(t);
  }
}

// Haber hash olu┼ştur (deduplikasyon i├ğin)
function getNewsHash(item) {
  const title = String(item.title || '')
    .toLowerCase()
    .trim();
  const link = String(item.link || '')
    .toLowerCase()
    .trim();
  return `${title}|${link}`;
}

// Kaynak hostname ├ğ─▒kar (UI'de g├Âsterim i├ğin)
function getHost(link = '') {
  try {
    const u = new URL(String(link));
    return u.hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

// Simple RSS XML parser
function parseRSSXML(xmlText) {
  try {
    const items = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match;

    while ((match = itemRegex.exec(xmlText)) !== null) {
      const itemXml = match[1];

      const title =
        itemXml
          .match(/<title>([\s\S]*?)<\/title>/)?.[1]
          ?.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
          .trim() || '';
      const link = itemXml.match(/<link>([\s\S]*?)<\/link>/)?.[1]?.trim() || '';
      const pubDate = itemXml.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1]?.trim() || '';
      const description =
        itemXml
          .match(/<description>([\s\S]*?)<\/description>/)?.[1]
          ?.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1') || '';

      // Extract thumbnail from multiple sources
      let thumbnail = '';

      // 1. Try media:content
      thumbnail = itemXml.match(/<media:content[^>]*url="([^"]+)"/)?.[1] || '';

      // 2. Try media:thumbnail
      if (!thumbnail) {
        thumbnail = itemXml.match(/<media:thumbnail[^>]*url="([^"]+)"/)?.[1] || '';
      }

      // 3. Try enclosure
      if (!thumbnail) {
        thumbnail = itemXml.match(/<enclosure[^>]*url="([^"]+)"/)?.[1] || '';
      }

      // 4. Extract from img tag in description
      if (!thumbnail && description) {
        const imgMatch = description.match(/<img[^>]*src=["']([^"']+)["']/);
        if (imgMatch) {
          thumbnail = imgMatch[1];
        }
      }

      // 5. Try content:encoded
      if (!thumbnail) {
        const contentMatch = itemXml.match(/<content:encoded[^>]*>([\s\S]*?)<\/content:encoded>/);
        if (contentMatch) {
          const contentHtml = contentMatch[1];
          const contentImgMatch = contentHtml.match(/<img[^>]*src=["']([^"']+)["']/);
          if (contentImgMatch) {
            thumbnail = contentImgMatch[1];
          }
        }
      }

      // 6. Try to extract from URL pattern (some feeds embed image in link)
      if (!thumbnail && link) {
        // Try fetching the page to get og:image
        // This will be handled by getCachedOrFetchImage later
      }

      if (title && link) {
        items.push({
          title,
          link,
          date: new Date(pubDate || 0).getTime(),
          thumb: thumbnail || null,
          source: getHost(link),
        });
      }
    }

    return items;
  } catch (e) {
    return [];
  }
}

// Sampled error logging (10'da 1 hatay─▒ logla)
function logSampledError(message, context) {
  errorCounter++;
  if (errorCounter % ERROR_SAMPLE_RATE === 0) {
    logFeedError(message, context);
  }
}

// Sa─şlay─▒c─▒ ba┼şar─▒ skorlar─▒n─▒ y├╝kle/kaydet
async function getProviderScores() {
  const scores = await storage.get(PROVIDER_SCORE_KEY, null);
  if (!scores) {
    return {
      rss2json: { success: 0, fail: 0 },
      feed2json: { success: 0, fail: 0 },
      cloudflare: { success: 0, fail: 0 },
    };
  }
  return scores;
}

async function updateProviderScore(provider, success) {
  const scores = await getProviderScores();
  if (!scores[provider]) scores[provider] = { success: 0, fail: 0 };
  if (success) {
    scores[provider].success++;
  } else {
    scores[provider].fail++;
  }
  await storage.set(PROVIDER_SCORE_KEY, scores);
}

// Ba┼şar─▒s─▒z provider'a adaptif timeout (ba┼şar─▒s─▒zl─▒k oran─▒na g├Âre)
async function getAdaptiveTimeout(provider) {
  const scores = await getProviderScores();
  const providerScore = scores[provider] || { success: 0, fail: 0 };
  const total = providerScore.success + providerScore.fail;
  if (total < 5) return 6000; // ─░lk 5 denemede normal timeout

  const failRate = providerScore.fail / total;
  if (failRate > 0.5) return 10000; // %50+ ba┼şar─▒s─▒zl─▒k ÔåÆ 10s
  if (failRate > 0.3) return 8000; // %30+ ba┼şar─▒s─▒zl─▒k ÔåÆ 8s
  return 6000; // Normal timeout
}

// G├Ârsel cache'den ├ğek veya sayfa ├ğekerek g├╝ncelle
async function getCachedOrFetchImage(link, rssThumb) {
  // ├ûnce cache'e bak
  const imageCache = (await storage.get(IMAGE_CACHE_KEY, null)) || {};
  const cached = imageCache[link];
  if (cached && Date.now() - cached.ts < IMAGE_CACHE_TTL_MS) {
    return cached.url;
  }

  // RSS'den gelen thumb varsa onu kullan
  if (rssThumb) {
    imageCache[link] = { url: rssThumb, ts: Date.now() };
    await storage.set(IMAGE_CACHE_KEY, imageCache);
    return rssThumb;
  }

  // Sayfa ├ğekerek bul (BleedingCool, AIPT, CBR i├ğin og:image)
  if (/bleedingcool\.com|aiptcomics\.com|cbr\.com/.test(link)) {
    try {
      const pageResp = await fetchWithTimeout(link, { ms: 5000 });
      if (pageResp.ok) {
        const pageHtml = await pageResp.text();
        const ogImageMatch = pageHtml.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
        if (ogImageMatch) {
          const imgUrl = normalizeImageUrl(ogImageMatch[1]);
          imageCache[link] = { url: imgUrl, ts: Date.now() };
          await storage.set(IMAGE_CACHE_KEY, imageCache);
          return imgUrl;
        }
      }
    } catch {}
  }

  return '';
}

// CORS bypass ile JSON fetch (Jina.ai fallback ile)
async function safeFetchJSON(url, { ms = 7000 } = {}) {
  try {
    const r = await fetchWithTimeout(url, { ms });
    if (r.ok) return await r.json();
  } catch {}
  // Fallback 1: AllOrigins
  try {
    const proxy = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
    const rr = await fetchWithTimeout(proxy, { ms: ms + 1500 });
    if (!rr.ok) throw 0;
    const j = await rr.json();
    if (typeof j?.contents === 'string') {
      try {
        return JSON.parse(j.contents);
      } catch {}
    }
  } catch {}
  // Fallback 2: Jina.ai (reader mode)
  try {
    const jinaProxy = `https://r.jina.ai/${url}`;
    const rrr = await fetchWithTimeout(jinaProxy, { ms: ms + 2000 });
    if (rrr.ok) {
      const text = await rrr.text();
      // Jina returns markdown/text, try to parse if JSON-like
      try {
        return JSON.parse(text);
      } catch {}
    }
  } catch {}
  return null;
}

// RSS feed'i JSON'a ├ğevir
async function fetchRSSasJSON(rssUrl) {
  const tracker = getBackoffTracker('comicNews', { baseDelayMs: 3000, maxDelayMs: 180000 });

  if (!tracker.canAttempt()) {
    return [];
  }

  const enc = encodeURIComponent(rssUrl);
  const providers = [
    { url: `https://api.rss2json.com/v1/api.json?rss_url=${enc}`, name: 'rss2json' },
    { url: `https://api.allorigins.win/raw?url=${enc}`, name: 'allorigins-raw', isRaw: true },
    { url: `https://www.toptal.com/developers/feed2json/convert?url=${enc}`, name: 'feed2json' },
  ];

  // Fetch from all providers in parallel; take the first valid result
  const attempts = providers.map(async ({ url, name }) => {
    const startTime = Date.now();
    const providerName = name;

    // Adaptif timeout kullan
    const adaptiveTimeout = await getAdaptiveTimeout(providerName);

    try {
      const r = await fetchWithTimeout(url, { ms: adaptiveTimeout, attempt: 0 });

      if (!r.ok) return null;

      // If raw XML, parse it manually
      if (providerName === 'allorigins-raw') {
        const xmlText = await r.text();
        const itemsArray = parseRSSXML(xmlText);
        if (!itemsArray || itemsArray.length === 0) return null;
        await updateProviderScore(providerName, true);
        return itemsArray;
      }

      const j = await r.json();

      // Standard JSON format support
      const itemsArray = Array.isArray(j?.items)
        ? j.items
        : Array.isArray(j?.data?.items)
          ? j.data.items
          : null;
      if (!itemsArray) return null;

      // Ba┼şar─▒l─▒ fetch, provider skorunu g├╝ncelle
      await updateProviderScore(providerName, true);

      const items = await Promise.all(
        itemsArray.map(async (it) => {
          const title = it.title || '';
          const link = it.link || it.url || '';
          const dateRaw =
            it.pubDate ||
            it.pubDateRaw ||
            it.pubDateISO ||
            it.date ||
            it.published ||
            it.date_published ||
            0;
          const date = new Date(dateRaw || 0).getTime();
          let thumb =
            it.thumbnail ||
            it.image ||
            (it.enclosure && (it.enclosure.link || it.enclosure.url)) ||
            it['media:thumbnail'] ||
            it['media:content'] ||
            it.media ||
            '';

          if (thumb && typeof thumb === 'object') {
            thumb =
              thumb.url ||
              thumb.link ||
              thumb.href ||
              (thumb[0] && (thumb[0].url || thumb[0].link || thumb[0].href)) ||
              '';
          }

          if (!thumb && it['media:thumbnail']) {
            const mt = it['media:thumbnail'];
            thumb = (mt && (mt.url || mt.link || mt.href)) || '';
          }

          if (!thumb && it['media:content']) {
            const mc = it['media:content'];
            thumb = (mc && (mc.url || mc.link || mc.href)) || '';
          }

          // BleedingCool (ve baz─▒ di─şer kaynaklar) image'─▒ genelde description/content i├ğinde tutuyor.
          if (!thumb) {
            const html = it.content || it.description || it.summary || '';
            if (html) {
              // Gelimi┼ş HTML parsing: srcset, src, data-src destekli
              const imgTagMatch = html.match(/<img[^>]*>/i);
              if (imgTagMatch) {
                const tag = imgTagMatch[0];
                // srcset i├ğin
                const srcsetMatch = tag.match(/srcset="([^"]+)"/i);
                if (srcsetMatch) {
                  const firstSrc = srcsetMatch[1].split(/\s*,\s*/)[0].split(/\s+/)[0];
                  thumb = firstSrc;
                }
                // src veya data-src i├ğin
                if (!thumb) {
                  const srcAttr = tag.match(/src="([^"]+)"/i) || tag.match(/data-src="([^"]+)"/i);
                  if (srcAttr) thumb = srcAttr[1];
                }
              }
            }
          }

          // Cache'den veya sayfa ├ğekerek g├Ârsel al
          thumb = await getCachedOrFetchImage(link, thumb);

          // Normalize: http->https, tracking parametrelerini temizle
          thumb = normalizeImageUrl(thumb) || '';

          // CDN g├Ârsellerinde tracking parametrelerini temizle ve optimize width ekle
          if (thumb && (/bleedingcool\.com/.test(thumb) || /cbr\.com/.test(thumb))) {
            try {
              const u = new URL(thumb);
              // Query parametrelerini temizle (w, h, quality gibi tracking params)
              u.searchParams.delete('w');
              u.searchParams.delete('h');
              u.searchParams.delete('quality');
              u.searchParams.delete('auto');
              u.searchParams.delete('fit');
              // Optimize width ekle (mobil i├ğin yeterli ├ğ├Âz├╝n├╝rl├╝k)
              if (!u.searchParams.has('w')) {
                u.searchParams.set('w', '800');
              }
              thumb = u.toString();
            } catch {}
          }

          return { title, link, date, thumb };
        })
      );
      return items;
    } catch {
      const latency = Date.now() - startTime;
      await updateProviderScore(providerName, false);
      logSampledError('RSS provider failed', { provider: providerName, latency, url: rssUrl });
      return null;
    }
  });

  const results = await Promise.allSettled(attempts);
  for (const res of results) {
    if (res.status === 'fulfilled' && Array.isArray(res.value)) {
      tracker.recordSuccess('rss2json');
      return res.value;
    }
  }
  tracker.recordFailure();
  logSampledError('RSS fetch failed', { url: rssUrl, attempts: providers.length });
  return [];
}

// Ba┼şl─▒k/link bazl─▒ "sadece ├ğizgi roman" filtresi
function isComicNewsItem(it = {}) {
  const t = String(it.title || '').toLowerCase();
  const u = String(it.link || '').toLowerCase();

  // Dizi/film/oyun vb. i├ğerenleri ele
  const BAD = [
    'trailer',
    'episode',
    'season',
    'finale',
    'casting',
    'cast',
    'actor',
    'actress',
    'streaming',
    'netflix',
    'hbo',
    'disney+',
    'amazon prime',
    'paramount+',
    'apple tv',
    'film',
    'movie',
    'tv',
    'show',
    'series trailer',
    'box office',
    'blu-ray',
    'dvd',
    'anime',
    'animation',
    'game',
    'gameplay',
    'dlc',
  ];

  // ├çizgi romanla tipik e┼şle┼şen anahtarlar
  const GOOD = [
    'comic',
    'comics',
    'issue',
    'variant',
    'one-shot',
    'oneshot',
    'trade paperback',
    'tpb',
    'omnibus',
    'graphic novel',
    'marvel',
    'dc',
    'image comics',
    'boom! studios',
    'idw',
    'dynamite',
    'cover reveal',
    'preview',
    'solicitations',
    'solicits',
  ];

  if (BAD.some((w) => t.includes(w) || u.includes(w))) return false;
  if (GOOD.some((w) => t.includes(w) || u.includes(w))) return true;

  // link yolu sezgiseli
  if (/\/comic(s)?\//.test(u)) return true;

  // #25 gibi say─▒ haberleri
  if (/#\d{1,4}\b/.test(t)) return true;

  return false;
}

// TR ├ğeviri kontrol├╝ (MyMemory uyar─▒s─▒)
function isBadTranslation(s) {
  return (
    typeof s === 'string' &&
    /(MYMEMORY\s+WARNING|PLEASE\s|INVALID|QUOTA|LIMIT|BLOCK|CONTACT)/i.test(s)
  );
}

// MyMemory ile TR'ye ├ğevir (g├╝nl├╝k limit kontrol├╝ ile)
async function translateTextMyMemory(q, source = 'auto', target = 'tr') {
  if (!q) return q;

  // G├╝nl├╝k limit kontrol├╝
  const limitData = (await storage.get(TRANSLATION_LIMIT_KEY, null)) || {
    count: 0,
    date: new Date().toDateString(),
  };

  const today = new Date().toDateString();
  if (limitData.date !== today) {
    // Yeni g├╝n, counter'─▒ s─▒f─▒rla
    limitData.count = 0;
    limitData.date = today;
  }

  if (limitData.count >= TRANSLATION_DAILY_LIMIT) {
    // Limit a┼ş─▒ld─▒, orijinali d├Ând├╝r
    return q;
  }

  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    q
  )}&langpair=${source}|${target}`;

  const data = await safeFetchJSON(url, { ms: 9000 });

  // Counter'─▒ art─▒r
  limitData.count++;
  await storage.set(TRANSLATION_LIMIT_KEY, limitData);

  if (!data || (data.responseStatus && data.responseStatus !== 200)) return q;

  // 1) Ana ├ğeviri
  const t = (data.responseData && data.responseData.translatedText) || '';
  if (t && !isBadTranslation(t)) return t;

  // 2) E┼şle┼şmelerden temiz bir alternatif varsa onu dene
  const cand = Array.isArray(data.matches)
    ? data.matches.find((m) => m && m.translation && !isBadTranslation(m.translation))
    : null;
  if (cand && cand.translation) return cand.translation;

  // 3) Olmad─▒ -> orijinal
  return q;
}

// Haber listesinde ba┼şl─▒klar─▒ ├ğevir + cache (uzun ├Âm├╝rl├╝ ├ğeviri cache'i ile)
export async function translateNewsList(items, cache, setCache, target = 'tr') {
  const LIMIT = 6; // translate fewer items eagerly to speed up

  // Uzun ├Âm├╝rl├╝ ├ğeviri cache'ini y├╝kle
  const persistentCache = (await storage.get(TRANSLATION_CACHE_KEY, null)) || {};
  const nextCache = { ...(cache || {}), ...persistentCache };

  const translateOne = async (s) => {
    if (!s) return s;
    if (nextCache[s]) return nextCache[s];
    const tr = await translateTextMyMemory(s, 'auto', target);
    const ok = tr && !isBadTranslation(tr);
    nextCache[s] = ok ? tr : s;
    persistentCache[s] = ok ? tr : s; // Persistent cache'e de ekle
    return ok ? tr : s;
  };

  const out = [];
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (i < LIMIT) {
      const trTitle = await translateOne(it.title);
      out.push({ ...it, trTitle });
    } else {
      out.push(it);
    }
  }

  if (setCache) setCache(nextCache);

  // Persistent cache'i kaydet (7 g├╝nl├╝k TTL ile)
  try {
    await storage.set(TRANSLATION_CACHE_KEY, persistentCache);
  } catch {}

  return out;
}

// Mock data fallback (network ba┼şar─▒s─▒z oldu─şunda)
const COMIC_NEWS_MOCK = [
  {
    title: 'Marvel Announces New Spider-Man Series',
    link: '#mock-comic-1',
    date: Date.now(),
    thumb: 'https://i.imgur.com/9xP5JhT.jpg',
    source: 'CBR',
    host: 'cbr.com',
  },
  {
    title: 'DC Comics Reveals Batman 2025 Plans',
    link: '#mock-comic-2',
    date: Date.now(),
    thumb: 'https://i.imgur.com/7kQZqgZ.jpg',
    source: 'AIPT',
    host: 'aiptcomics.com',
  },
  {
    title: 'Image Comics Launches New Horror Title',
    link: '#mock-comic-3',
    date: Date.now(),
    thumb: 'https://i.imgur.com/2xN8KpL.jpg',
    source: 'Bleeding Cool',
    host: 'bleedingcool.com',
  },
];

export async function getCachedComicNews() {
  const cached = await storage.get(CACHE_KEY, null);
  if (!cached || !Array.isArray(cached.items)) return [];
  return cached.items;
}

export async function loadNewsFromFeeds() {
  try {
    const now = Date.now();
    const cached = await storage.get(CACHE_KEY, null);
    const cachedBySource = cached && typeof cached.bySource === 'object' ? cached.bySource : {};

    const perSource = await Promise.all(
      NEWS_FEEDS.map(async (feed) => {
        const cachedEntry = cachedBySource[feed.id];
        const ttlMinutes = cachedEntry?.ttlMinutes || feed.ttlMinutes || 30;
        const ttlMs = ttlMinutes * 60 * 1000;
        const isFresh =
          cachedEntry &&
          Array.isArray(cachedEntry.items) &&
          cachedEntry.items.length > 0 &&
          cachedEntry.ts &&
          now - cachedEntry.ts < ttlMs;

        if (isFresh) {
          return { id: feed.id, name: feed.name, ttlMinutes, items: cachedEntry.items };
        }

        const items = await fetchRSSasJSON(feed.url);
        const normalized = (Array.isArray(items) ? items : [])
          .filter(Boolean)
          .filter(isComicNewsItem)
          .map((it) => {
            const title = String(it.title || '').trim();
            const link = String(it.link || it.url || '').trim();
            if (!title || !link) return null;
            const date =
              typeof it.date === 'number' && it.date
                ? it.date
                : new Date(it.date || it.pubDate || 0).getTime();
            const thumb = typeof it.thumb === 'string' ? it.thumb : it.thumbnail || '';
            const host = getHost(link);
            return {
              title,
              link,
              date,
              thumb,
              source: feed.name,
              host,
            };
          })
          .filter(Boolean)
          .sort((a, b) => (b.date || 0) - (a.date || 0))
          .slice(0, 20);

        return { id: feed.id, name: feed.name, ttlMinutes, items: normalized };
      })
    );

    const seen = new Set();
    const merged = [];
    for (const src of perSource) {
      if (!src || !Array.isArray(src.items)) continue;
      for (const item of src.items) {
        const hash = getNewsHash(item);
        if (seen.has(hash)) continue;
        seen.add(hash);
        merged.push(item);
      }
    }

    const finalItems = merged.length
      ? merged.sort((a, b) => (b.date || 0) - (a.date || 0)).slice(0, 20)
      : COMIC_NEWS_MOCK;

    try {
      const bySource = {};
      for (const src of perSource) {
        if (!src || !Array.isArray(src.items)) continue;
        bySource[src.id] = { items: src.items, ts: now, ttlMinutes: src.ttlMinutes };
      }
      await storage.set(CACHE_KEY, { items: finalItems, ts: now, bySource });
    } catch {}

    return finalItems;
  } catch (err) {
    logSampledError('Comic news fetch failed', { error: String(err) });
    const cached = await storage.get(CACHE_KEY, null);
    if (cached && Array.isArray(cached.items) && cached.items.length > 0) {
      return cached.items;
    }
    return COMIC_NEWS_MOCK;
  }
}

// Convenience: returns cached immediately and refresh promise
export async function loadNewsCachedThenRefresh() {
  const initial = await getCachedComicNews();
  const refresh = loadNewsFromFeeds();
  return { initial, refresh };
}

// Export for ComicNews component
export async function loadComicNewsFromFeeds() {
  console.log('­şô░ Comic News (NewsRail): Loading...');
  const items = await loadNewsFromFeeds();
  console.log('­şô░ Comic News (NewsRail): Received', items?.length || 0, 'items');
  return items;
}
