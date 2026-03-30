import Constants from 'expo-constants';

const CHANNEL_ID = 'UCImy6dp1nVQ040_3TJalsLg';
const CHANNEL_URL = 'https://www.youtube.com/@fig%C3%BCrc%C3%BCn%C3%BCnseyirdefteri';
const CHANNEL_SOURCE = 'Figurcunun Seyir Defteri';
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

const RSS2JSON_API_KEY =
  Constants?.expoConfig?.extra?.RSS2JSON_API_KEY ||
  Constants?.manifest?.extra?.RSS2JSON_API_KEY ||
  process.env.EXPO_PUBLIC_RSS2JSON_API_KEY ||
  process.env.RSS2JSON_API_KEY ||
  '';

let cache = [];
let cacheAt = 0;
const CACHE_TTL = 30 * 60 * 1000;

function toIsoDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function normalizeItem(item = {}) {
  const link =
    item.link ||
    item.url ||
    item.guid ||
    (item.id ? `https://www.youtube.com/watch?v=${item.id}` : null);
  if (!link) return null;
  const title = String(item.title || '').trim();
  if (!title) return null;

  return {
    id: String(item.guid || item.id || link),
    title,
    link,
    thumbnail:
      item.thumbnail ||
      item.enclosure?.link ||
      item.thumbnail_url ||
      item.media_thumbnail ||
      null,
    publishedAt: toIsoDate(item.pubDate || item.published || item.publishedAt),
  };
}

async function fromRss2Json(limit = 3) {
  const enc = encodeURIComponent(FEED_URL);
  const keyPart = RSS2JSON_API_KEY ? `&api_key=${RSS2JSON_API_KEY}` : '';
  const url = `https://api.rss2json.com/v1/api.json?rss_url=${enc}&count=${Math.max(
    limit,
    3
  )}${keyPart}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`rss2json ${res.status}`);
  const data = await res.json();
  const items = Array.isArray(data?.items) ? data.items : [];

  return items.map(normalizeItem).filter(Boolean).slice(0, limit);
}

function parseTag(xml, tagName) {
  const m = xml.match(new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)</${tagName}>`, 'i'));
  if (!m) return '';
  return m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
}

async function fromRawYoutubeFeed(limit = 3) {
  const res = await fetch(FEED_URL);
  if (!res.ok) throw new Error(`yt-feed ${res.status}`);
  const xml = await res.text();

  const entries = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/gi;
  let match;
  while ((match = entryRegex.exec(xml)) !== null) {
    entries.push(match[1]);
  }

  return entries
    .map((entry) => {
      const videoId = parseTag(entry, 'yt:videoId');
      const title = parseTag(entry, 'title');
      const published = parseTag(entry, 'published');
      const thumbMatch = entry.match(/<media:thumbnail[^>]*url="([^"]+)"/i);
      const thumbnail = thumbMatch?.[1] || null;
      if (!videoId || !title) return null;
      return {
        id: videoId,
        title,
        link: `https://www.youtube.com/watch?v=${videoId}`,
        thumbnail,
        publishedAt: toIsoDate(published),
      };
    })
    .filter(Boolean)
    .slice(0, limit);
}

export async function loadCreatorChannelVideos(limit = 3) {
  const now = Date.now();
  if (cache.length && now - cacheAt < CACHE_TTL) return cache.slice(0, limit);

  try {
    const items = await fromRss2Json(limit);
    cache = items;
    cacheAt = now;
    return items;
  } catch {
    try {
      const items = await fromRawYoutubeFeed(limit);
      cache = items;
      cacheAt = now;
      return items;
    } catch {
      return [];
    }
  }
}

export function getCreatorChannelUrl() {
  return CHANNEL_URL;
}

export async function loadCreatorChannelNewsItems(limit = 1) {
  const safeLimit = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 1;
  if (safeLimit <= 0) return [];

  const videos = await loadCreatorChannelVideos(safeLimit);
  return videos
    .filter((video) => video?.title && video?.link)
    .map((video, idx) => ({
      id: `creator-yt-${video.id || idx}`,
      title: video.title,
      link: video.link,
      thumb: video.thumbnail || null,
      thumbnail: video.thumbnail || null,
      source: CHANNEL_SOURCE,
      host: 'youtube.com',
      creator: true,
    }));
}
