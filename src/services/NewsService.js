// src/services/NewsService.js

// Cache for figure news
let figureNewsCache = null;
let figureCacheTimestamp = 0;
const FIGURE_CACHE_TTL = 30 * 60 * 1000; // 30 dakika

// Fallback mock data
const FIGURE_NEWS_MOCK = [
  {
    title: 'New Marvel Legends Wave Announced',
    link: '#mock-figure-1',
    source: 'toyark.com',
    thumbnail: 'https://i.imgur.com/5xR6YnK.jpg',
    pubDate: new Date().toISOString(),
  },
  {
    title: 'Hot Toys Spider-Man Figure Revealed',
    link: '#mock-figure-2',
    source: 'thefwoosh.com',
    thumbnail: 'https://i.imgur.com/8kPLmqN.jpg',
    pubDate: new Date().toISOString(),
  },
  {
    title: 'McFarlane DC Multiverse Updates',
    link: '#mock-figure-3',
    source: 'actionfigureinsider.com',
    thumbnail: 'https://i.imgur.com/3xT7HzM.jpg',
    pubDate: new Date().toISOString(),
  },
];

// ... mevcut fonksiyonların altına ekle
export async function translateNewsList(list) {
  // Şimdilik olduğu gibi geri döndürüyoruz (çeviri yapılmıyor)
  return list;
}

// Figür haberlerini yükle
export async function loadFigureNewsFromFeeds() {
  // Cache kontrolü
  const now = Date.now();
  if (figureNewsCache && now - figureCacheTimestamp < FIGURE_CACHE_TTL) {
    console.log('📦 Figure news: Using cached data');
    return figureNewsCache;
  }

  try {
    const feeds = [
      'https://www.toyark.com/feed',
      'https://www.thefwoosh.com/feed',
      'https://www.actionfigureinsider.com/feed/',
    ];

    const all = [];

    // Her feed için paralel istek at (Promise.allSettled)
    const promises = feeds.map(async (url) => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);

        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!res.ok) return null;

        const xml = await res.text();

        // Parse RSS/Atom XML doğrudan
        const items = [];
        const itemRegex = /<item>([\s\S]*?)<\/item>/g;
        let match;

        while ((match = itemRegex.exec(xml)) !== null) {
          const itemXml = match[1];

          // Title
          const titleMatch = itemXml.match(/<title[^>]*>([\s\S]*?)<\/title>/);
          const title = titleMatch ? titleMatch[1].replace(/<[^>]*>/g, '').trim() : '';

          // Link
          const linkMatch = itemXml.match(/<link[^>]*>([\s\S]*?)<\/link>/);
          const link = linkMatch ? linkMatch[1].trim() : '';

          // PubDate
          const pubDateMatch = itemXml.match(/<pubDate>(.*?)<\/pubDate>/);
          const pubDate = pubDateMatch ? pubDateMatch[1] : '';

          // Description
          const descMatch = itemXml.match(/<description[^>]*>([\s\S]*?)<\/description>/);
          const description = descMatch ? descMatch[1] : '';

          // Extract image from multiple sources
          let thumbnail = null;

          // 1. Try media:content
          const mediaMatch = itemXml.match(/<media:content[^>]*url=["']([^"']+)["']/);
          if (mediaMatch) thumbnail = mediaMatch[1];

          // 2. Try media:thumbnail
          if (!thumbnail) {
            const mediaThumbMatch = itemXml.match(/<media:thumbnail[^>]*url=["']([^"']+)["']/);
            if (mediaThumbMatch) thumbnail = mediaThumbMatch[1];
          }

          // 3. Try enclosure
          if (!thumbnail) {
            const enclosureMatch = itemXml.match(
              /<enclosure[^>]*url=["']([^"']+)["'][^>]*type=["']image/
            );
            if (enclosureMatch) thumbnail = enclosureMatch[1];
          }

          // 4. Extract from img tag in description
          if (!thumbnail && description) {
            const imgMatch = description.match(/<img[^>]*src=["']([^"']+)["']/);
            if (imgMatch) thumbnail = imgMatch[1];
          }

          // 5. Try content:encoded
          if (!thumbnail) {
            const contentMatch = itemXml.match(
              /<content:encoded[^>]*>([\s\S]*?)<\/content:encoded>/
            );
            if (contentMatch) {
              const contentHtml = contentMatch[1];
              const contentImgMatch = contentHtml.match(/<img[^>]*src=["']([^"']+)["']/);
              if (contentImgMatch) thumbnail = contentImgMatch[1];
            }
          }

          if (title && link) {
            items.push({
              title,
              link,
              source: new URL(link).hostname.replace('www.', ''),
              thumbnail: thumbnail || null,
              pubDate: new Date(pubDate || 0).getTime(),
            });
          }
        }

        if (items.length) {
          console.log(`✅ Figure news: ${url} - ${items.length} items`);
          return items;
        }

        return null;
      } catch (err) {
        console.log(`❌ Figure news fetch failed for ${url}:`, err.message);
        return null;
      }
    });

    const results = await Promise.allSettled(promises);
    results.forEach((result) => {
      if (result.status === 'fulfilled' && result.value) {
        all.push(...result.value);
      }
    });

    // Tarihe göre sırala (en yeni üstte)
    all.sort((a, b) => (b.pubDate || 0) - (a.pubDate || 0));

    // Tekrarlanan başlıkları kaldır
    const uniq = [];
    const seen = new Set();
    for (const n of all) {
      if (!seen.has(n.title)) {
        seen.add(n.title);
        uniq.push(n);
      }
    }

    // İlk 20 haberi al ve karıştır
    const top20 = uniq.slice(0, 20);

    // Shuffle
    for (let i = top20.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [top20[i], top20[j]] = [top20[j], top20[i]];
    }

    console.log(`📰 Figure news: Loaded ${top20.length} items`);

    figureNewsCache = top20;
    figureCacheTimestamp = now;

    return top20;
  } catch (err) {
    console.error('❌ loadFigureNewsFromFeeds error:', err.message);
    return FIGURE_NEWS_MOCK;
  }
}
