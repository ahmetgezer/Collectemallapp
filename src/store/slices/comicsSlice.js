import { create } from 'zustand';
import { mergeFieldDefinitions } from '../../utils/customFieldsManager';
import { storage } from '../../utils/storage';
import { useAppStore } from './appSlice';

// Comics koleksiyonu için Zustand slice
export const useComicsStore = create((set, get) => ({
  // State
  collection: [],
  favorites: [],
  selected: null,
  editingComic: null,
  customFields: [], // Custom field definitions (empty = use defaults)

  // Filters
  query: '',
  favOnly: false,
  readFilter: null,
  yearMin: '',
  yearMax: '',
  publisherFilter: '',
  authorFilter: '',
  artistFilter: '',
  categoryFilter: '',
  formatFilter: '',
  conditionFilter: '',
  sortKey: 'date_desc',

  // UI State
  view: 'library',
  viewMode: 'list',
  filtersOpen: false,
  searchField: null,

  // Actions - Collection Management
  setCollection: (collection) => set({ collection }),

  addComic: async (comic) => {
    const { collection } = get();
    const newCollection = [...collection, comic];
    console.log('🔵 Comics Store addComic:', {
      before: collection.length,
      after: newCollection.length,
      comic: comic.title || comic.name,
      saving: true,
    });
    set({ collection: newCollection });
    try {
      await storage.set('collection', newCollection);
      void useAppStore.getState().markLocalDirty?.();
      void useAppStore.getState().markLocalDirty?.();
      void useAppStore.getState().trackItemUpsert('comics', comic, null);
      console.log('✅ Comics saved to storage, count:', newCollection.length);
    } catch (err) {
      console.error('❌ Failed to save collection:', err);
    }

  },

  updateComic: async (id, updates) => {
    const { collection } = get();
    const prev = collection.find((item) => item.id === id || item.isbn === id) || null;
    const newCollection = collection.map((item) =>
      item.id === id || item.isbn === id ? { ...item, ...updates } : item
    );
    set({ collection: newCollection });
    try {
      await storage.set('collection', newCollection);
      void useAppStore.getState().markLocalDirty?.();
      const next = newCollection.find((item) => item.id === id || item.isbn === id) || null;
      if (next) void useAppStore.getState().trackItemUpsert('comics', next, prev);
    } catch (err) {
      console.error('❌ Failed to save collection:', err);
    }

  },
  deleteComic: async (id) => {
    const { collection, favorites } = get();
    const now = Date.now();
    const newCollection = collection.map((item) =>
      item.id === id || item.isbn === id ? { ...item, deletedAt: now, updatedAt: now } : item
    );
    const newFavorites = Array.isArray(favorites) ? favorites.filter((fav) => fav !== id) : [];
    set({ collection: newCollection, favorites: newFavorites });
    try {
      await storage.set('collection', newCollection);
      storage.set('favorites_comics', newFavorites);
      void useAppStore.getState().markLocalDirty?.();
    } catch (err) {
      console.error('WARN Failed to save collection:', err);
    }
  },

  // Actions - Favorites
  setFavorites: (favorites) => set({ favorites }),

  toggleFavorite: (id) => {
    const { favorites } = get();
    const newFavorites = favorites.includes(id)
      ? favorites.filter((fav) => fav !== id)
      : [...favorites, id];
    set({ favorites: newFavorites });
    storage.set('favorites_comics', newFavorites);
    void useAppStore.getState().markLocalDirty?.();
  },

  // Actions - Selection
  setSelected: (id) => set({ selected: id }),
  setEditingComic: (comic) => set({ editingComic: comic }),

  // Actions - Filters
  setQuery: (query) => set({ query }),
  setFavOnly: (favOnly) => set({ favOnly }),
  setReadFilter: (readFilter) => set({ readFilter }),
  setYearMin: (yearMin) => set({ yearMin }),
  setYearMax: (yearMax) => set({ yearMax }),
  setPublisherFilter: (publisherFilter) => set({ publisherFilter }),
  setAuthorFilter: (authorFilter) => set({ authorFilter }),
  setArtistFilter: (artistFilter) => set({ artistFilter }),
  setCategoryFilter: (categoryFilter) => set({ categoryFilter }),
  setFormatFilter: (formatFilter) => set({ formatFilter }),
  setConditionFilter: (conditionFilter) => set({ conditionFilter }),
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
      artistFilter: '',
      categoryFilter: '',
      formatFilter: '',
      conditionFilter: '',
      searchField: null,
    }),

  // Actions - UI
  setView: (view) => set({ view }),
  setViewMode: (viewMode) => {
    set({ viewMode });
    storage.set('ui.viewmode.comics', viewMode);
  },
  setFiltersOpen: (filtersOpen) => set({ filtersOpen }),
  setSearchField: (searchField) => set({ searchField }),

  // Actions - Custom Fields
  setCustomFields: (customFields) => {
    set({ customFields });
    storage.set('customFields_comics', customFields);
  },

  getFieldDefinitions: () => {
    const { customFields } = get();
    return mergeFieldDefinitions('comics', customFields);
  },

  // Hydration
  hydrate: async () => {
    try {
      let collection = await storage.get('collection', []);
      const favorites = await storage.get('favorites_comics', []);
      const viewMode = await storage.get('ui.viewmode.comics', 'list');
      const customFields = await storage.get('customFields_comics', []);

      const isSoftDeleted = (item) => {
        const deletedAt = Number(item?.deletedAt || item?.deleted_at || 0);
        return Number.isFinite(deletedAt) && deletedAt > 0;
      };

      let softDeletedCount = Array.isArray(collection)
        ? collection.filter((item) => item && typeof item === 'object' && isSoftDeleted(item))
            .length
        : 0;

      // Recovery: if everything is soft-deleted, the UI will look empty even though data exists.
      // This can happen after a bad import/restore. Clear tombstones to bring items back.
      if (
        Array.isArray(collection) &&
        collection.length > 0 &&
        softDeletedCount === collection.length
      ) {
        const repaired = collection.map((item) => {
          if (!item || typeof item !== 'object') return item;
          const next = { ...item };
          if ('deletedAt' in next) delete next.deletedAt;
          if ('deleted_at' in next) delete next.deleted_at;
          return next;
        });
        try {
          await storage.set('collection', repaired);
          collection = repaired;
          softDeletedCount = 0;
          console.warn('[repair] Comics: cleared deletedAt for all items (all were soft-deleted).');
        } catch (e) {
          console.warn('[repair] Comics: failed to persist repair:', e);
        }
      }

      console.log('🔵 Comics Store hydrated:', {
        collectionCount: collection.length,
        softDeletedCount,
        favoritesCount: favorites.length,
        viewMode,
        customFieldsCount: customFields.length,
        firstComic: collection[0]?.title || 'none',
      });

      if (!Array.isArray(collection)) {
        console.warn('⚠️ collection is not an array:', typeof collection);
      }

      set({
        collection: Array.isArray(collection) ? collection : [],
        favorites: Array.isArray(favorites) ? favorites : [],
        viewMode,
        customFields: Array.isArray(customFields) ? customFields : [],
      });
    } catch (err) {
      console.error('❌ Hydration error:', err);
      set({ collection: [], favorites: [], customFields: [] });
    }
  },
}));
