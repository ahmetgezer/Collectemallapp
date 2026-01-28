import { create } from 'zustand';
import { mergeFieldDefinitions } from '../../utils/customFieldsManager';
import { storage } from '../../utils/storage';
import { useAppStore } from './appSlice';

const ensureMangaId = (item, index = 0) => {
  if (!item || typeof item !== 'object') return item;
  if (item.id) return item;
  const basis =
    item.isbn || item.createdAt || item.updatedAt || `${item.title || 'manga'}-${index}`;
  return { ...item, id: `manga-${String(basis)}` };
};

const normalizeMangaArray = (items) =>
  Array.isArray(items) ? items.map((it, idx) => ensureMangaId(it, idx)) : [];

// Manga koleksiyonu için Zustand slice (comics benzeri ama tamamen ayrı storage key kullanır)
export const useMangaStore = create((set, get) => ({
  // State
  manga: [],
  favorites: [],
  selected: null,
  editingManga: null,
  customFields: [],

  // Filters (MVP)
  query: '',
  favOnly: false,
  readFilter: null,
  yearMin: '',
  yearMax: '',
  publisherFilter: '',
  authorFilter: '',
  sortKey: 'date_desc',

  // UI State
  view: 'manga_home',
  viewMode: 'list',
  filtersOpen: false,
  searchField: null,

  // Actions - Collection Management
  setManga: (manga) => set({ manga: normalizeMangaArray(manga) }),

  addManga: async (mangaItem) => {
    const { manga } = get();
    const now = Date.now();
    const item = ensureMangaId(
      {
        ...(mangaItem || {}),
        collectionType: 'manga',
        createdAt: mangaItem?.createdAt || now,
        updatedAt: now,
      },
      manga.length
    );
    const next = [...manga, item];
    set({ manga: next });
    try {
      await storage.set('manga', next);
      void useAppStore.getState().markLocalDirty?.();
      void useAppStore.getState().trackItemUpsert?.('manga', item, null);
    } catch (err) {
      console.error('WARN Failed to save manga:', err);
    }
  },

  updateManga: async (id, updates) => {
    const { manga } = get();
    const prev = manga.find((item) => item.id === id || item.isbn === id) || null;
    const next = manga.map((item) =>
      item.id === id || item.isbn === id
        ? { ...item, ...updates, collectionType: 'manga', updatedAt: Date.now() }
        : item
    );
    set({ manga: next });
    try {
      await storage.set('manga', next);
      void useAppStore.getState().markLocalDirty?.();
      const updated = next.find((item) => item.id === id || item.isbn === id) || null;
      if (updated) void useAppStore.getState().trackItemUpsert?.('manga', updated, prev);
    } catch (err) {
      console.error('WARN Failed to save manga:', err);
    }
  },

  deleteManga: async (id) => {
    const { manga, favorites } = get();
    const now = Date.now();
    const next = manga.map((item) =>
      item.id === id || item.isbn === id ? { ...item, deletedAt: now, updatedAt: now } : item
    );
    const nextFavorites = Array.isArray(favorites) ? favorites.filter((fav) => fav !== id) : [];
    set({ manga: next, favorites: nextFavorites });
    try {
      await storage.set('manga', next);
      void storage.set('favorites_manga', nextFavorites);
      void useAppStore.getState().markLocalDirty?.();
    } catch (err) {
      console.error('WARN Failed to save manga:', err);
    }
  },

  // Actions - Favorites
  setFavorites: (favorites) => set({ favorites: Array.isArray(favorites) ? favorites : [] }),

  toggleFavorite: (id) => {
    const { favorites } = get();
    const next = favorites.includes(id)
      ? favorites.filter((fav) => fav !== id)
      : [...favorites, id];
    set({ favorites: next });
    storage.set('favorites_manga', next);
    void useAppStore.getState().markLocalDirty?.();
  },

  // Actions - Selection
  setSelected: (id) => set({ selected: id }),
  setEditingManga: (manga) => set({ editingManga: manga }),

  // Actions - Filters
  setQuery: (query) => set({ query }),
  setFavOnly: (favOnly) => set({ favOnly }),
  setReadFilter: (readFilter) => set({ readFilter }),
  setYearMin: (yearMin) => set({ yearMin }),
  setYearMax: (yearMax) => set({ yearMax }),
  setPublisherFilter: (publisherFilter) => set({ publisherFilter }),
  setAuthorFilter: (authorFilter) => set({ authorFilter }),
  setSortKey: (sortKey) => set({ sortKey }),

  clearAllFilters: () =>
    set({
      query: '',
      favOnly: false,
      readFilter: null,
      yearMin: '',
      yearMax: '',
      publisherFilter: '',
      authorFilter: '',
      searchField: null,
    }),

  // Actions - UI
  setView: (view) => set({ view }),
  setViewMode: (viewMode) => {
    set({ viewMode });
    storage.set('ui.viewmode.manga', viewMode);
  },
  setFiltersOpen: (filtersOpen) => set({ filtersOpen }),
  setSearchField: (searchField) => set({ searchField }),

  // Actions - Custom Fields
  setCustomFields: (customFields) => {
    set({ customFields: Array.isArray(customFields) ? customFields : [] });
    storage.set('customFields_manga', customFields);
  },

  getFieldDefinitions: () => {
    const { customFields } = get();
    // MVP: reuse comics field definitions until manga-specific dictionary is added.
    return mergeFieldDefinitions('comics', customFields);
  },

  // Hydration
  hydrate: async () => {
    try {
      const repairKey = 'repair.manga.cleanup.v3';
      const mangaRaw = normalizeMangaArray(await storage.get('manga', []));
      let manga = mangaRaw
        .filter((it) => it?.isManga === true || String(it?.collectionType || '') === 'manga')
        .map((it) => ({ ...it, collectionType: 'manga' }));

      // One-time cleanup: if manga storage accidentally contains comics duplicates, drop overlaps.
      try {
        const alreadyRepaired = await storage.get(repairKey, false);
        if (!alreadyRepaired && (manga.length > 0 || mangaRaw.length > 0)) {
          const comicsRaw = await storage.get('collection', []);
          const comicKeys = new Set();
          (Array.isArray(comicsRaw) ? comicsRaw : []).forEach((it) => {
            const id = String(it?.id || '').trim();
            const isbn = String(it?.isbn || '').trim();
            if (id) comicKeys.add(id);
            if (isbn) comicKeys.add(isbn);
          });
          const cleaned = manga.filter((it) => {
            const id = String(it?.id || '').trim();
            const isbn = String(it?.isbn || '').trim();
            if (!id && !isbn) return true;
            return !comicKeys.has(id) && !comicKeys.has(isbn);
          });
          if (cleaned.length !== manga.length || manga.length !== mangaRaw.length) {
            manga = cleaned;
            await storage.set('manga', cleaned);
          }
          await storage.set(repairKey, true);
        }
      } catch {}
      const favorites = await storage.get('favorites_manga', []);
      const viewMode = await storage.get('ui.viewmode.manga', 'list');
      const customFields = await storage.get('customFields_manga', []);

      set({
        manga,
        favorites: Array.isArray(favorites) ? favorites : [],
        viewMode,
        customFields: Array.isArray(customFields) ? customFields : [],
      });
    } catch (err) {
      console.error('WARN Manga hydration error:', err);
      set({ manga: [], favorites: [], customFields: [] });
    }
  },
}));
