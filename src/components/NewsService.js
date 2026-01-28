// services/NewsService.js

// Comic haber kaynakları
export const NEWS_FEEDS = ['https://comicbookrss.com/rss', 'https://anothercomicfeed.com/rss'];

// Figür haber kaynakları
export const FIGURE_NEWS_FEEDS = [
  'https://www.figurenews.com/rss',
  'https://www.statueforum.com/rss',
];

// RSS'i JSON'a çevir
async function fetchRSSasJSON(rssUrl) {
  const enc = encodeURIComponent(rssUrl);
  const providers = [
    `https://api.rss2json.com/v1/api.json?rss_url=${enc}`,
    `https://www.toptal.com/developers/feed2json/convert?url=${enc}`,
  ];
  for (const url of providers) {
    try {
      const r = await fetch(url);
      if (!r.ok) continue;
      const j = await r.json();
      if (!Array.isArray(j?.items)) continue;

      return j.items.map((it) => {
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
        const thumb =
          it.thumbnail ||
          it.image ||
          (it.enclosure && (it.enclosure.link || it.enclosure.url)) ||
          '';
        return { title, link, date, thumb };
      });
    } catch (e) {
      // sıradaki sağlayıcıya geç
    }
  }
  return [];
}

// Birden fazla feed'i topla
async function fetchNewsFromFeeds(feeds) {
  let allNews = [];
  for (let url of feeds) {
    const items = await fetchRSSasJSON(url);
    allNews = allNews.concat(items);
  }
  return allNews.sort((a, b) => b.date - a.date); // en yeni yukarıda
}

// Comic haberlerini yükle
export async function loadComicNewsFromFeeds(setNews, setLoading) {
  setLoading(true);
  try {
    const fetched = await fetchNewsFromFeeds(NEWS_FEEDS);
    setNews(fetched);
    return fetched;
  } catch (e) {
    console.error('Comic News fetch error:', e);
    return [];
  } finally {
    setLoading(false);
  }
}

// Figür haberlerini yükle
export async function loadFigureNewsFromFeeds(setNews, setLoading) {
  setLoading(true);
  try {
    const fetched = await fetchNewsFromFeeds(FIGURE_NEWS_FEEDS);
    setNews(fetched);
    return fetched;
  } catch (e) {
    console.error('Figure News fetch error:', e);
    return [];
  } finally {
    setLoading(false);
  }
}
