import Constants from 'expo-constants';

let cardNewsCache = null;
let cardNewsCacheTimestamp = 0;
const CARD_NEWS_CACHE_TTL = 30 * 60 * 1000; // 30 minutes
const CARD_NEWS_MOCK_IMAGE = require('../../assets/images/thumbnail.png');
let pageImageCache = new Map();

const RSS2JSON_API_KEY =
  Constants?.expoConfig?.extra?.RSS2JSON_API_KEY ||
  Constants?.manifest?.extra?.RSS2JSON_API_KEY ||
  process.env.EXPO_PUBLIC_RSS2JSON_API_KEY ||
  process.env.RSS2JSON_API_KEY ||
  '';

const FEEDS = [
  { id: 'pokebeach', name: 'PokeBeach', url: 'https://www.pokebeach.com/feed' },
  { id: 'ygorganization', name: 'YGOrganization', url: 'https://ygorganization.com/feed/' },
  { id: 'mtggoldfish', name: 'MTGGoldfish', url: 'https://www.mtggoldfish.com/feed' },
];

const CARD_NEWS_MOCK = [
  {
    title: 'Card news: New set preview',
    link: '#mock-cards-1',
    date: Date.now(),
    thumb: CARD_NEWS_MOCK_IMAGE,
    source: 'Collect Em All',
    host: 'collectemallapp.com',
  },
  {
    title: 'Card news: Tournament meta update',
    link: '#mock-cards-2',
    date: Date.now(),
    thumb: CARD_NEWS_MOCK_IMAGE,
    source: 'Collect Em All',
    host: 'collectemallapp.com',
  },
  {
    title: 'Card news: Market watch',
    link: '#mock-cards-3',
    date: Date.now(),
    thumb: CARD_NEWS_MOCK_IMAGE,
    source: 'Collect Em All',
    host: 'collectemallapp.com',
  },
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
  for (let i = 0; i < 2; i += 1) {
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

function isProbablyXml(text) {
  const s = String(text || '').trim();
  if (!s) return false;
  if (!s.startsWith('<')) return false;
  return /<(rss|feed|rdf:RDF|channel|item)\b/i.test(s);
}

async function fetchWithTimeout(url, { ms = 9000 } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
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
    const res = await fetchWithTimeout(link, { ms: 9000 });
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

      let thumb = '';
      thumb = itemXml.match(/<media:content[^>]*url=['"]([^'"]+)['"]/i)?.[1] || '';
      if (!thumb) thumb = itemXml.match(/<media:thumbnail[^>]*url=['"]([^'"]+)['"]/i)?.[1] || '';
      if (!thumb) thumb = itemXml.match(/<enclosure[^>]*url=['"]([^'"]+)['"]/i)?.[1] || '';
      if (!thumb && contentEncoded) thumb = extractImageFromHTML(contentEncoded) || '';
      if (!thumb && description) thumb = extractImageFromHTML(description) || '';

      if (title && link) {
        items.push({
          title,
          link,
          pubDate,
          date: new Date(pubDate || 0).getTime(),
          thumb: decodeUrlEntities(thumb),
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
    providers.push(
      `https://api.rss2json.com/v1/api.json?rss_url=${enc}&api_key=${RSS2JSON_API_KEY}&count=12`
    );
  }
  providers.push(`https://api.allorigins.win/raw?url=${enc}`);
  providers.push(`https://r.jina.ai/http://${String(url).replace(/^https?:\/\//, '')}`);

  for (const providerUrl of providers) {
    try {
      const res = await fetchWithTimeout(providerUrl, { ms: 12000 });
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
          const thumb =
            decodeUrlEntities(item?.thumbnail) ||
            decodeUrlEntities(item?.enclosure?.link) ||
            decodeUrlEntities(item?.thumb) ||
            extractImageFromHTML(item?.content || item?.['content:encoded'] || item?.description) ||
            '';

          return {
            title,
            link,
            pubDate,
            date: new Date(pubDate || 0).getTime(),
            thumb,
          };
        })
        .filter(Boolean);

      if (mapped.length) return mapped;
    } catch {
      continue;
    }
  }

  return [];
}

export async function loadCardNewsFromFeeds() {
  const now = Date.now();
  if (cardNewsCache && now - cardNewsCacheTimestamp < CARD_NEWS_CACHE_TTL) {
    return cardNewsCache;
  }

  try {
    const results = await Promise.allSettled(FEEDS.map((feed) => parseRSS(feed.url)));

    let all = [];
    results.forEach((res, idx) => {
      if (res.status !== 'fulfilled') return;
      const items = Array.isArray(res.value) ? res.value : [];
      if (!items.length) return;
      const feed = FEEDS[idx];
      all.push(
        ...items.map((item) => ({
          title: item.title,
          link: item.link,
          date:
            typeof item.date === 'number' && item.date
              ? item.date
              : new Date(item.pubDate || 0).getTime(),
          thumb: item.thumb ? decodeUrlEntities(item.thumb) : '',
          source: feed.name,
          host: getHost(item.link) || getHost(feed.url),
        }))
      );
    });

    all = all.filter((it) => it.title && it.link);
    all.sort((a, b) => (b.date || 0) - (a.date || 0));

    const top = all.length ? all.slice(0, 20).map((it) => ({ ...it })) : CARD_NEWS_MOCK;

    let enrichedCount = 0;
    for (const it of top) {
      if (enrichedCount >= 6) break;
      if (it.thumb) continue;
      const img = await getPagePreviewImage(it.link);
      if (img) it.thumb = img;
      enrichedCount += 1;
    }

    cardNewsCache = top;
    cardNewsCacheTimestamp = Date.now();
    return top;
  } catch {
    return cardNewsCache || CARD_NEWS_MOCK;
  }
}

