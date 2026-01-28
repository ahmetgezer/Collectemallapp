import Constants from 'expo-constants';

// Hot Wheels / Diecast Haber Kaynaklari (RSS)

// Cache for model car news
let modelCarNewsCache = null;
let modelCarCacheTimestamp = 0;
const MODEL_CAR_CACHE_TTL = 30 * 60 * 1000; // 30 dakika

let pageImageCache = new Map();

const RSS2JSON_API_KEY =
  Constants?.expoConfig?.extra?.RSS2JSON_API_KEY ||
  Constants?.manifest?.extra?.RSS2JSON_API_KEY ||
  process.env.EXPO_PUBLIC_RSS2JSON_API_KEY ||
  process.env.RSS2JSON_API_KEY ||
  '';

const MODEL_CAR_MOCK_IMAGE = require('../../assets/images/thumbnail.png');

// Fallback mock data
const MODEL_CAR_NEWS_MOCK = [
  {
    title: 'Hot Wheels 2025 Mainline Reveals',
    link: '#mock-modelcar-1',
    thumbnail: MODEL_CAR_MOCK_IMAGE,
    pubDate: new Date().toISOString(),
  },
  {
    title: 'New Tomica Premium Collection',
    link: '#mock-modelcar-2',
    thumbnail: MODEL_CAR_MOCK_IMAGE,
    pubDate: new Date().toISOString(),
  },
  {
    title: 'Matchbox Collectors Edition News',
    link: '#mock-modelcar-3',
    thumbnail: MODEL_CAR_MOCK_IMAGE,
    pubDate: new Date().toISOString(),
  },
];

function decodeUrlEntities(u) {
  return String(u || '')
    .replace(/&amp;/g, '&')
    .replace(/&#038;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\\u0026/g, '&')
    .trim();
}

async function fetchWithTimeout(url, { ms = 7000 } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

function extractPreviewImageFromPageHtml(html) {
  const h = String(html || '');
  if (!h) return null;

  const candidates = [];

  const og = h.match(/<meta[^>]+property=['"]og:image['"][^>]+content=['"]([^'"]+)['"]/i)?.[1];
  if (og) candidates.push(og);

  const tw = h.match(/<meta[^>]+name=['"]twitter:image['"][^>]+content=['"]([^'"]+)['"]/i)?.[1];
  if (tw) candidates.push(tw);

  const jsonLdThumb = h.match(/"thumbnailUrl"\s*:\s*"([^"]+)"/i)?.[1];
  if (jsonLdThumb) candidates.push(jsonLdThumb);

  const jsonLdContent = h.match(/"contentUrl"\s*:\s*"([^"]+)"/i)?.[1];
  if (jsonLdContent) candidates.push(jsonLdContent);

  const wpFeatured = h.match(
    /<img[^>]+class=['"][^'"]*wp-post-image[^'"]*['"][^>]+src=['"]([^'"]+)['"]/i
  )?.[1];
  if (wpFeatured) candidates.push(wpFeatured);

  // Last resort: first image in full HTML.
  const anyImg = extractImageFromHTML(h);
  if (anyImg) candidates.push(anyImg);

  const cleaned = candidates
    .map(decodeUrlEntities)
    .filter(Boolean)
    .filter((u) => !u.startsWith('data:'));

  return cleaned[0] || null;
}

async function getPagePreviewImage(url) {
  const link = String(url || '').trim();
  if (!link) return null;

  if (pageImageCache.has(link)) return pageImageCache.get(link);

  try {
    const res = await fetchWithTimeout(link, { ms: 7000 });
    if (!res.ok) {
      pageImageCache.set(link, null);
      return null;
    }
    const html = await res.text();
    const img = extractPreviewImageFromPageHtml(html);
    pageImageCache.set(link, img || null);
    return img || null;
  } catch {
    pageImageCache.set(link, null);
    return null;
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
      const contentEncoded =
        itemXml
          .match(/<content:encoded>([\s\S]*?)<\/content:encoded>/)?.[1]
          ?.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1') || '';

      // Extract thumbnail - Try multiple sources
      let thumb = '';

      // 1) media:content or media:thumbnail
      thumb = itemXml.match(/<media:content[^>]*url=['"]([^'"]+)['"]/i)?.[1] || '';
      if (!thumb) thumb = itemXml.match(/<media:thumbnail[^>]*url=['"]([^'"]+)['"]/i)?.[1] || '';

      // 2) enclosure
      if (!thumb) thumb = itemXml.match(/<enclosure[^>]*url=['"]([^'"]+)['"]/i)?.[1] || '';

      // 3) content:encoded (WordPress feeds often have images here)
      if (!thumb && contentEncoded) {
        thumb = extractImageFromHTML(contentEncoded) || '';
      }

      // 4) description fallback
      if (!thumb && description) {
        thumb = extractImageFromHTML(description) || '';
      }

      if (title && link) {
        items.push({ title, link, date: new Date(pubDate || 0).getTime(), thumb, description });
      }
    }

    return items;
  } catch (e) {
    return [];
  }
}

function isProbablyXml(text) {
  const s = String(text || '').trim();
  if (!s) return false;
  if (!s.startsWith('<')) return false;
  return /<(rss|feed|rdf:RDF|channel|item)\b/i.test(s);
}

// DiecastSociety, Orange Track Diecast, The Diecast Model Blog, Reddit
const FEEDS = [
  'https://www.diecastsociety.com/feed/',
  'https://orangetrackdiecast.com/feed/',
  'https://lamleygroup.com/feed/',
];

// RSS'i parse et
async function parseRSS(url) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const normalizeUrl = (u) => decodeUrlEntities(u);

    // Try multiple providers with fallback
    const providers = [];
    if (RSS2JSON_API_KEY) {
      providers.push(
        `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}&api_key=${RSS2JSON_API_KEY}&count=10`
      );
    }
    providers.push(`https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`);
    providers.push(`https://r.jina.ai/http://${String(url).replace(/^https?:\/\//, '')}`);

    for (const providerUrl of providers) {
      try {
        const res = await fetch(providerUrl, { signal: controller.signal });

        if (!res.ok) continue;

        const bodyText = await res.text();

        // Some providers return RSS XML but with text/plain; detect by content.
        if (isProbablyXml(bodyText)) {
          const parsedItems = parseRSSXML(bodyText);
          if (parsedItems && parsedItems.length) {
            clearTimeout(timeoutId);
            return parsedItems.map((item) => ({
              title: item.title,
              link: item.link,
              pubDate: item.pubDate || new Date(item.date || 0).toISOString(),
              thumbnail:
                item.thumb ||
                item.thumbnail ||
                (item.description && extractImageFromHTML(item.description)) ||
                null,
            }));
          }
          continue;
        }

        // Otherwise, try JSON.
        let json;
        try {
          json = JSON.parse(bodyText);
        } catch {
          continue;
        }

        const items = json?.items || json?.data?.items;
        if (items && items.length) {
          clearTimeout(timeoutId);
          return items.map((item) => ({
            title: item.title,
            link: item.link,
            pubDate: item.pubDate,
            thumbnail:
              normalizeUrl(item.thumbnail) ||
              normalizeUrl(item.enclosure?.link) ||
              extractImageFromHTML(item.content || item['content:encoded'] || item.description) ||
              null,
          }));
        }
      } catch (e) {
        continue;
      }
    }

    clearTimeout(timeoutId);
    return [];
  } catch (e) {
    return [];
  }
}

// HTML'den ilk <img> tag'ini cikar (yuksek cozunurluk tercih et)
function extractImageFromHTML(html) {
  if (!html) return null;

  // Tum img taglerini bul
  const sourceCandidates = [];

  // Prefer srcset (pick the largest width if present)
  const srcsetMatches = [...String(html).matchAll(/<img[^>]+srcset=['"]([^'"]+)['"][^>]*>/gi)];
  for (const m of srcsetMatches) {
    const srcset = String(m[1] || '').trim();
    if (!srcset) continue;

    const parts = srcset
      .split(',')
      .map((p) => p.trim())
      .map((p) => {
        const [u, w] = p.split(/\s+/);
        const width = Number(String(w || '').replace(/[^0-9]/g, '')) || 0;
        return { url: u, width };
      })
      .filter((p) => p.url);

    if (!parts.length) continue;
    parts.sort((a, b) => b.width - a.width);
    sourceCandidates.push(parts[0].url);
  }

  // Fallback to src / lazy-load attrs
  const attrMatches = [
    ...String(html).matchAll(
      /<img[^>]+(?:src|data-src|data-lazy-src|data-original|data-orig-file|data-large-file|data-medium-file)=['"]([^'"]+)['"]/gi
    ),
  ];
  for (const m of attrMatches) sourceCandidates.push(m[1]);

  const decodeUrl = (u) =>
    String(u || '')
      .replace(/&amp;/g, '&')
      .replace(/&#038;/g, '&')
      .replace(/&quot;/g, '"')
      .trim();

  const images = sourceCandidates
    .map(decodeUrl)
    .filter(Boolean)
    .filter((u) => !u.startsWith('data:'));
  if (!images.length) return null;

  // Yuksek cozunurluklu gorselleri tercih et

  // Once 'scaled', 'large' veya yuksek cozunurluk iceren URL'leri ara
  const highRes = images.find(
    (url) => url.includes('scaled') || url.includes('large') || url.match(/\d{3,4}x\d{3,4}/) // 800x600 gibi buyuk boyutlar
  );

  if (highRes) return highRes;

  // Yoksa wp-content iceren gorselleri tercih et (genelde orijinal boyut)
  const wpContent = images.find((url) => url.includes('wp-content') && !url.includes('150x150'));
  if (wpContent) return wpContent;

  // Son care: ilk gorseli dondur ama thumbnail/kucuk boyutlari atla
  return images.find((url) => !url.includes('150x150') && !url.includes('thumbnail')) || images[0];
}

export async function getModelCarNews() {
  // Cache kontrolu
  const now = Date.now();
  const cacheHasMissingLamleyImages =
    modelCarNewsCache &&
    modelCarNewsCache.some(
      (it) =>
        (String(it?.link || '').includes('lamleygroup.com') ||
          String(it?.link || '').includes('diecastsociety.com')) &&
        (it.thumbnail == null || it.thumbnail === '')
    );
  if (
    modelCarNewsCache &&
    now - modelCarCacheTimestamp < MODEL_CAR_CACHE_TTL &&
    !cacheHasMissingLamleyImages
  ) {
    console.log('[news] Model car: cached data used');
    return modelCarNewsCache;
  }

  try {
    // Paralel istekler
    const promises = FEEDS.map((feed) => parseRSS(feed));
    const results = await Promise.allSettled(promises);

    let allNews = [];
    results.forEach((result, idx) => {
      if (result.status === 'fulfilled' && result.value?.length > 0) {
        allNews = [...allNews, ...result.value];
        console.log(`[news] Model car: ${FEEDS[idx]} - ${result.value.length} items`);
      }
    });

    // Eger hic haber yuklenmediyse hemen mock dondur
    if (allNews.length === 0) {
      console.log('[news] Model car: no feed data, using mock');
      return MODEL_CAR_NEWS_MOCK;
    }

    // Tarihe gore sirala (en yeni ustte)
    allNews.sort((a, b) => {
      const dateA = new Date(a.pubDate || 0);
      const dateB = new Date(b.pubDate || 0);
      return dateB - dateA;
    });

    // Ilk 20 haberi al ve karistir
    const top20 = allNews.slice(0, 20);

    // If some items have no image in RSS (notably DiecastSociety/Lamley), try extracting from the page HTML.
    let enrichedCount = 0;
    for (const it of top20) {
      if (enrichedCount >= 6) break; // limit extra fetches per refresh
      const link = String(it?.link || '');
      const needs =
        !it.thumbnail && (link.includes('diecastsociety.com') || link.includes('lamleygroup.com'));
      if (!needs) continue;

      const img = await getPagePreviewImage(link);
      if (img) it.thumbnail = img;
      enrichedCount++;
    }

    // Karistir (shuffle) - 3 siteden gelen haberleri karisik goster
    for (let i = top20.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [top20[i], top20[j]] = [top20[j], top20[i]];
    }

    // Cache'e kaydet
    modelCarNewsCache = top20;
    modelCarCacheTimestamp = Date.now();
    return top20;
  } catch (err) {
    console.log('[news] Model car: error occurred, using mock');
    // Hata durumunda eski cache veya mock data dondur
    return modelCarNewsCache || MODEL_CAR_NEWS_MOCK;
  }
}
