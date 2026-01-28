import Constants from 'expo-constants';

let mangaNewsCache = null;
let mangaNewsCacheTimestamp = 0;
const MANGA_NEWS_CACHE_TTL = 30 * 60 * 1000; // 30 minutes
let pageImageCache = new Map();

const RSS2JSON_API_KEY =
  Constants?.expoConfig?.extra?.RSS2JSON_API_KEY ||
  Constants?.manifest?.extra?.RSS2JSON_API_KEY ||
  process.env.EXPO_PUBLIC_RSS2JSON_API_KEY ||
  process.env.RSS2JSON_API_KEY ||
  '';

const MANGA_MOCK_IMAGE = require('../../assets/images/thumbnail.png');

const MANGA_NEWS_MOCK = [
  {
    title: 'Manga news: New series announcement',
    link: '#mock-manga-1',
    date: Date.now(),
    thumb: MANGA_MOCK_IMAGE,
    source: 'MyAnimeList',
    host: 'myanimelist.net',
  },
  {
    title: 'Manga news: Upcoming volume release',
    link: '#mock-manga-2',
    date: Date.now(),
    thumb: MANGA_MOCK_IMAGE,
    source: 'OtakuNews',
    host: 'otakunews.com',
  },
  {
    title: 'Manga news: Publisher spotlight',
    link: '#mock-manga-3',
    date: Date.now(),
    thumb: MANGA_MOCK_IMAGE,
    source: 'AnimeCorner',
    host: 'animecorner.me',
  },
];

const FEEDS = [
  { id: 'myanimelist', name: 'MyAnimeList', url: 'https://myanimelist.net/rss/news.xml' },
  { id: 'otakunews', name: 'OtakuNews', url: 'https://www.otakunews.com/rss/rss.xml' },
  { id: 'animecorner', name: 'AnimeCorner', url: 'https://animecorner.me/category/news/manga/rss' },
];

function decodeUrlEntities(value) {
  const cleaned = String(value || '')
    .replace(/&amp;/g, '&')
    .replace(/&#038;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\\u0026/g, '&')
    .trim();

  if (cleaned.startsWith('//')) return `https:${cleaned}`;
  return cleaned;
}

function decodeHtmlEntities(value) {
  let s = String(value || '');
  // Some feeds double-encode HTML (e.g. &amp;lt;img ...&amp;gt;)
  for (let i = 0; i < 2; i++) {
    s = s
      .replace(/&amp;/g, '&')
      .replace(/&#038;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&apos;/g, "'");
  }
  return s;
}

async function fetchWithTimeout(url, { ms = 8000 } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

function isProbablyXml(text) {
  const s = String(text || '').trim();
  if (!s) return false;
  if (!s.startsWith('<')) return false;
  return /<(rss|feed|rdf:RDF|channel|item)\b/i.test(s);
}

function extractImageFromHTML(html) {
  if (!html) return null;

  const normalizedHtml = decodeHtmlEntities(html);

  const sourceCandidates = [];

  const srcsetMatches = [...normalizedHtml.matchAll(/<img[^>]+srcset=['"]([^'"]+)['"][^>]*>/gi)];
  for (const m of srcsetMatches) {
    const srcset = String(m[1] || '').trim();
    if (!srcset) continue;

    const parts = srcset
      .split(',')
      .map((p) => p.trim())
      .map((p) => {
        const [url, w] = p.split(/\s+/);
        const width = Number(String(w || '').replace(/[^0-9]/g, '')) || 0;
        return { url, width };
      })
      .filter((p) => p.url);

    if (!parts.length) continue;
    parts.sort((a, b) => b.width - a.width);
    sourceCandidates.push(parts[0].url);
  }

  const attrMatches = [
    ...normalizedHtml.matchAll(
      /<img[^>]+(?:src|data-src|data-lazy-src|data-original|data-orig-file|data-large-file|data-medium-file)=['"]([^'"]+)['"]/gi
    ),
  ];
  for (const m of attrMatches) sourceCandidates.push(m[1]);

  const images = sourceCandidates
    .map(decodeUrlEntities)
    .filter(Boolean)
    .filter((u) => !u.startsWith('data:'));
  if (!images.length) return null;

  const highRes = images.find((url) => url.includes('large') || url.match(/\d{3,4}x\d{3,4}/));
  if (highRes) return highRes;

  const wpContent = images.find((url) => url.includes('wp-content') && !url.includes('150x150'));
  if (wpContent) return wpContent;

  return images.find((url) => !url.includes('150x150') && !url.includes('thumbnail')) || images[0];
}

function extractPreviewImageFromPageHtml(html) {
  const h = decodeHtmlEntities(html);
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
    const res = await fetchWithTimeout(link, { ms: 8000 });
    if (!res.ok) {
      pageImageCache.set(link, null);
      return null;
    }
    const html = await res.text();
    const img = extractPreviewImageFromPageHtml(html);
    pageImageCache.set(link, img || null);
    return img || null;
  } catch {
    try {
      // Web CORS fallback: fetch via jina proxy
      const jinaUrl = `https://r.jina.ai/http://${link.replace(/^https?:\/\//, '')}`;
      const res = await fetchWithTimeout(jinaUrl, { ms: 9000 });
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
}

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
          .replace(/<[^>]*>/g, '')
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

      const decodedDescription = decodeHtmlEntities(description);
      const decodedContent = decodeHtmlEntities(contentEncoded);

      let thumb = '';
      thumb = itemXml.match(/<media:content[^>]*url=['"]([^'"]+)['"]/i)?.[1] || '';
      if (!thumb) thumb = itemXml.match(/<media:thumbnail[^>]*url=['"]([^'"]+)['"]/i)?.[1] || '';
      if (!thumb) thumb = itemXml.match(/<enclosure[^>]*url=['"]([^'"]+)['"]/i)?.[1] || '';
      if (!thumb && decodedContent) thumb = extractImageFromHTML(decodedContent) || '';
      if (!thumb && decodedDescription) thumb = extractImageFromHTML(decodedDescription) || '';

      if (title && link) {
        items.push({
          title,
          link,
          pubDate,
          date: new Date(pubDate || 0).getTime(),
          thumb: decodeUrlEntities(thumb),
          description: decodedDescription || description,
        });
      }
    }

    return items;
  } catch {
    return [];
  }
}

function getHost(link) {
  try {
    return new URL(link).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

async function parseRSS(feedUrl) {
  const url = String(feedUrl || '').trim();
  if (!url) return [];

  const providers = [];
  const enc = encodeURIComponent(url);

  if (RSS2JSON_API_KEY) {
    providers.push({
      url: `https://api.rss2json.com/v1/api.json?rss_url=${enc}&api_key=${RSS2JSON_API_KEY}&count=12`,
      name: 'rss2json',
    });
  }

  providers.push({ url: `https://api.allorigins.win/raw?url=${enc}`, name: 'allorigins-raw' });
  providers.push({
    url: `https://r.jina.ai/http://${String(url).replace(/^https?:\/\//, '')}`,
    name: 'jina',
  });

  for (const provider of providers) {
    try {
      const res = await fetchWithTimeout(provider.url, { ms: 12000 });
      if (!res.ok) continue;

      const bodyText = await res.text();
      if (isProbablyXml(bodyText)) {
        const parsed = parseRSSXML(bodyText);
        if (parsed.length) return parsed;
        continue;
      }

      let json;
      try {
        json = JSON.parse(bodyText);
      } catch {
        continue;
      }

      const items = json?.items || json?.data?.items;
      if (!Array.isArray(items) || !items.length) continue;

      const mapped = items
        .map((item) => {
          const title = String(item?.title || '').trim();
          const link = String(item?.link || item?.url || '').trim();
          if (!title || !link) return null;

          const pubDate = item?.pubDate || item?.published || item?.date || '';
          const date = new Date(pubDate || 0).getTime();
          const content = item?.content || item?.['content:encoded'] || item?.description || '';
          const thumb =
            decodeUrlEntities(item?.thumbnail) ||
            decodeUrlEntities(item?.enclosure?.link) ||
            decodeUrlEntities(item?.thumb) ||
            extractImageFromHTML(content) ||
            '';

          return { title, link, pubDate, date, thumb };
        })
        .filter(Boolean);

      if (mapped.length) return mapped;
    } catch {
      continue;
    }
  }

  return [];
}

export async function loadMangaNewsFromFeeds() {
  const now = Date.now();
  if (mangaNewsCache && now - mangaNewsCacheTimestamp < MANGA_NEWS_CACHE_TTL) {
    return mangaNewsCache;
  }

  try {
    const results = await Promise.allSettled(FEEDS.map((feed) => parseRSS(feed.url)));

    let all = [];
    results.forEach((res, idx) => {
      if (res.status !== 'fulfilled') return;
      const items = Array.isArray(res.value) ? res.value : [];
      if (!items.length) return;

      const feed = FEEDS[idx];
      const mapped = items.map((item) => ({
        title: item.title,
        link: item.link,
        date:
          typeof item.date === 'number' && item.date
            ? item.date
            : new Date(item.pubDate || 0).getTime(),
        thumb: item.thumb ? decodeUrlEntities(item.thumb) : '',
        source: feed.name,
        host: getHost(item.link) || getHost(feed.url),
      }));

      all.push(...mapped);
    });

    all = all.filter((it) => it.title && it.link);
    all.sort((a, b) => (b.date || 0) - (a.date || 0));

    const top = all.length ? all.slice(0, 20).map((it) => ({ ...it })) : MANGA_NEWS_MOCK;

    let enrichedCount = 0;
    for (const it of top) {
      if (enrichedCount >= 6) break;
      if (it.thumb) continue;

      const img = await getPagePreviewImage(it.link);
      if (img) {
        it.thumb = img;
      }
      enrichedCount++;
    }

    if (__DEV__) {
      const withImage = top.filter((it) => !!it.thumb).length;
      console.log(`[news] Manga: loaded ${top.length} items (images: ${withImage})`);
    }

    mangaNewsCache = top;
    mangaNewsCacheTimestamp = Date.now();

    return top;
  } catch {
    return mangaNewsCache || MANGA_NEWS_MOCK;
  }
}
