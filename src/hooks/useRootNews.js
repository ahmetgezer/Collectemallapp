import { useCallback, useEffect, useRef, useState } from 'react';
import { loadNewsFromFeeds, translateNewsList } from '../services/comicNews';
import { useNewsStore } from '../store/slices/newsSlice';
import { storage } from '../utils/storage';

export function useRootNews({ hydrated, collectionType, view, comicsCount }) {
  const newsEnabled = useNewsStore((state) => state.newsEnabled);
  const newsAutoTR = useNewsStore((state) => state.newsAutoTR);
  const newsTRCache = useNewsStore((state) => state.newsTRCache);
  const figNewsEnabled = useNewsStore((state) => state.figNewsEnabled);
  const modelCarsNewsEnabled = useNewsStore((state) => state.modelCarsNewsEnabled);
  const mangaNewsEnabled = useNewsStore((state) => state.mangaNewsEnabled);
  const cardsNewsEnabled = useNewsStore((state) => state.cardsNewsEnabled);

  const setNews = useNewsStore((state) => state.setNews);
  const setNewsLoading = useNewsStore((state) => state.setNewsLoading);
  const setNewsEnabled = useNewsStore((state) => state.setNewsEnabled);
  const setNewsAutoTR = useNewsStore((state) => state.setNewsAutoTR);
  const setNewsTRCache = useNewsStore((state) => state.setNewsTRCache);
  const setFigNewsEnabled = useNewsStore((state) => state.setFigNewsEnabled);
  const setModelCarsNews = useNewsStore((state) => state.setModelCarsNews);
  const setModelCarsNewsEnabled = useNewsStore((state) => state.setModelCarsNewsEnabled);
  const setMangaNewsEnabled = useNewsStore((state) => state.setMangaNewsEnabled);
  const setCardsNewsEnabled = useNewsStore((state) => state.setCardsNewsEnabled);

  const initDoneRef = useRef(false);
  const [initDone, setInitDone] = useState(false);

  useEffect(() => {
    if (initDoneRef.current) return;
    initDoneRef.current = true;

    let active = true;
    (async () => {
      try {
        const cachedModelCarNews = await storage.get('modelcars.news.cache', []);
        const figuresEnabled = await storage.get('figures.news.enabled', true);
        const modelCarsEnabled = await storage.get('modelcars.news.enabled', true);
        const mangaEnabled = await storage.get('manga.news.enabled', true);
        const cardsEnabled = await storage.get('cards.news.enabled', true);
        const loadedNewsEnabled = await storage.get('news.enabled', true);
        const loadedAutoTR = await storage.get('news.autoTR', true);
        const loadedTRCache = await storage.get('news.tr.cache', {});

        if (!active) return;

        setModelCarsNews(Array.isArray(cachedModelCarNews) ? cachedModelCarNews : []);
        setFigNewsEnabled(typeof figuresEnabled === 'boolean' ? figuresEnabled : true);
        setModelCarsNewsEnabled(typeof modelCarsEnabled === 'boolean' ? modelCarsEnabled : true);
        setMangaNewsEnabled(typeof mangaEnabled === 'boolean' ? mangaEnabled : true);
        setCardsNewsEnabled(typeof cardsEnabled === 'boolean' ? cardsEnabled : true);
        setNewsEnabled(typeof loadedNewsEnabled === 'boolean' ? loadedNewsEnabled : true);
        setNewsAutoTR(Boolean(loadedAutoTR));
        setNewsTRCache(loadedTRCache && typeof loadedTRCache === 'object' ? loadedTRCache : {});
      } catch {
        // ignore - defaults will be used
      } finally {
        if (active) setInitDone(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [
    setFigNewsEnabled,
    setMangaNewsEnabled,
    setCardsNewsEnabled,
    setModelCarsNews,
    setModelCarsNewsEnabled,
    setNewsAutoTR,
    setNewsEnabled,
    setNewsTRCache,
  ]);

  // Translation settings + cache persistence
  useEffect(() => {
    if (!hydrated || !initDone) return;
    if (typeof newsEnabled === 'boolean') {
      storage.set('news.enabled', newsEnabled);
    }
    if (typeof figNewsEnabled === 'boolean') {
      storage.set('figures.news.enabled', figNewsEnabled);
    }
    if (typeof modelCarsNewsEnabled === 'boolean') {
      storage.set('modelcars.news.enabled', modelCarsNewsEnabled);
    }
    if (typeof mangaNewsEnabled === 'boolean') {
      storage.set('manga.news.enabled', mangaNewsEnabled);
    }
    if (typeof cardsNewsEnabled === 'boolean') {
      storage.set('cards.news.enabled', cardsNewsEnabled);
    }
    storage.set('news.autoTR', newsAutoTR);
    storage.set('news.tr.cache', newsTRCache);
  }, [
    hydrated,
    initDone,
    newsEnabled,
    figNewsEnabled,
    modelCarsNewsEnabled,
    mangaNewsEnabled,
    cardsNewsEnabled,
    newsAutoTR,
    newsTRCache,
  ]);

  // Model cars news fetch (best-effort; component has fallback)
  useEffect(() => {
    if (!modelCarsNewsEnabled) return;
    let active = true;

    const fetchModelCarNews = async () => {
      try {
        const url =
          'https://newsapi.org/v2/everything?q=Hot+Wheels+OR+diecast+cars&language=en&sortBy=publishedAt&apiKey=YOUR_API_KEY';
        const res = await fetch(url);
        const json = await res.json();

        if (!active) return;
        if (json?.articles) {
          setModelCarsNews(json.articles);
          storage.set('modelcars.news.cache', json.articles);
        }
      } catch {
        // Silently fail - ModelCarNewsStrip will use mock data
      }
    };

    fetchModelCarNews();
    return () => {
      active = false;
    };
  }, [modelCarsNewsEnabled, setModelCarsNews]);

  const refreshNews = useCallback(async () => {
    setNewsLoading(true);
    const items = await loadNewsFromFeeds();
    __DEV__ && console.log('📰 Comic News (NewsRail): Received', items?.length || 0, 'items');
    let out = items;
    if (newsAutoTR) {
      const freshCache = {};
      out = await translateNewsList(items, freshCache, setNewsTRCache, 'tr');
    }
    setNews(out);
    setNewsLoading(false);
  }, [newsAutoTR, setNews, setNewsLoading, setNewsTRCache]);

  // Auto refresh on library view
  useEffect(() => {
    if (!(newsEnabled && collectionType === 'comics' && view === 'library')) return;

    const hasCollection = typeof comicsCount === 'number' && comicsCount >= 0;
    if (!hasCollection) return;

    const timer = setTimeout(() => {
      refreshNews();
    }, 500);

    return () => clearTimeout(timer);
  }, [newsEnabled, collectionType, view, comicsCount, refreshNews]);

  return {
    newsEnabled,
    setNewsEnabled,
    figNewsEnabled,
    setFigNewsEnabled,
    modelCarsNewsEnabled,
    setModelCarsNewsEnabled,
    mangaNewsEnabled,
    setMangaNewsEnabled,
    cardsNewsEnabled,
    setCardsNewsEnabled,
  };
}

export default useRootNews;
