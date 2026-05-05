import { create } from 'zustand';

// News state'i için ayrı Zustand slice (gereksiz render'ı önlemek için)
export const useNewsStore = create((set) => ({
  // Comic News State
  news: [],
  newsLoading: false,
  newsEnabled: true,
  newsAutoTR: true,
  newsTRCache: {},

  // Figure News State
  figureNews: [],
  figureNewsLoading: false,
  figNewsEnabled: true,

  // Model Car News State
  modelCarsNews: [],
  modelCarsNewsLoading: false,
  modelCarsNewsEnabled: true,

  // Manga News toggle (items are handled by MangaNews service cache)
  mangaNewsEnabled: true,
  cardsNewsEnabled: true,

  // Actions
  setNews: (news) => set({ news }),
  setNewsLoading: (loading) => set({ newsLoading: loading }),
  setNewsEnabled: (enabled) => {
    // ✅ FIX: Only accept boolean values, prevent function corruption
    if (typeof enabled === 'boolean') {
      set({ newsEnabled: enabled });
    }
  },
  setNewsAutoTR: (autoTR) => set({ newsAutoTR: autoTR }),
  setNewsTRCache: (cache) => set({ newsTRCache: cache }),

  setFigureNews: (news) => set({ figureNews: news }),
  setFigureNewsLoading: (loading) => set({ figureNewsLoading: loading }),
  setFigNewsEnabled: (enabled) => set({ figNewsEnabled: enabled }),

  setModelCarsNews: (news) => set({ modelCarsNews: news }),
  setModelCarsNewsLoading: (loading) => set({ modelCarsNewsLoading: loading }),
  setModelCarsNewsEnabled: (enabled) => set({ modelCarsNewsEnabled: enabled }),

  setMangaNewsEnabled: (enabled) => {
    if (typeof enabled === 'boolean') set({ mangaNewsEnabled: enabled });
  },
  setCardsNewsEnabled: (enabled) => {
    if (typeof enabled === 'boolean') set({ cardsNewsEnabled: enabled });
  },

  // Clear all news
  clearAllNews: () =>
    set({
      news: [],
      figureNews: [],
      modelCarsNews: [],
      newsLoading: false,
      figureNewsLoading: false,
      modelCarsNewsLoading: false,
    }),
}));

// Selectors (sadece ilgili state değiştiğinde render)
export const useComicNews = () =>
  useNewsStore((state) => ({
    news: state.news,
    loading: state.newsLoading,
    enabled: state.newsEnabled,
    autoTR: state.newsAutoTR,
    trCache: state.newsTRCache,
  }));

export const useFigureNews = () =>
  useNewsStore((state) => ({
    news: state.figureNews,
    loading: state.figureNewsLoading,
    enabled: state.figNewsEnabled,
  }));

export const useModelCarNews = () =>
  useNewsStore((state) => ({
    news: state.modelCarsNews,
    loading: state.modelCarsNewsLoading,
    enabled: state.modelCarsNewsEnabled,
  }));
