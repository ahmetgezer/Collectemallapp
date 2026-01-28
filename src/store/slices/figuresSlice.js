import { create } from 'zustand';
import { mergeFieldDefinitions } from '../../utils/customFieldsManager';
import { storage } from '../../utils/storage';
import { useAppStore } from './appSlice';

// Figures koleksiyonu için Zustand slice
export const useFiguresStore = create((set, get) => ({
  // State
  figures: [],
  favorites: [],
  selected: null,
  customFields: [], // Custom field definitions

  // Filters
  query: '',
  favOnly: false,
  yearMin: '',
  yearMax: '',
  figBrandFilter: '',
  figLineFilter: '',
  figSeriesFilter: '',
  figCharacterFilter: '',
  figScaleFilter: '',
  figMaterialFilter: '',
  figCategoryFilter: '',
  figConditionFilter: '',
  figPurchaseTypeFilter: '',
  figBoxStateFilter: '',
  figAccessoryStateFilter: '',
  sortKey: 'date_desc',

  // UI State
  view: 'figures_home',
  viewMode: 'list',
  filtersOpen: false,
  searchField: null,
  showFigureSimilar: false,

  // Actions - Collection Management
  setFigures: (figures) => set({ figures }),

  addFigure: async (figure) => {
    const { figures } = get();
    const newFigures = [...figures, figure];
    set({ figures: newFigures });
    try {
      await storage.set('figures', newFigures);
      void useAppStore.getState().markLocalDirty?.();
      void useAppStore.getState().markLocalDirty?.();
      void useAppStore.getState().trackItemUpsert('figures', figure, null);
    } catch (err) {
      console.error('❌ Failed to save figures:', err);
    }
  },

  updateFigure: async (id, updates) => {
    const { figures } = get();
    const prev = figures.find((item) => item.id === id) || null;
    const newFigures = figures.map((item) => (item.id === id ? { ...item, ...updates } : item));
    set({ figures: newFigures });
    try {
      await storage.set('figures', newFigures);
      void useAppStore.getState().markLocalDirty?.();
      const next = newFigures.find((item) => item.id === id) || null;
      if (next) void useAppStore.getState().trackItemUpsert('figures', next, prev);
    } catch (err) {
      console.error('❌ Failed to save figures:', err);
    }
  },
  deleteFigure: async (id) => {
    const { figures, favorites } = get();
    const now = Date.now();
    const newFigures = figures.map((item) =>
      item.id === id ? { ...item, deletedAt: now, updatedAt: now } : item
    );
    const newFavorites = Array.isArray(favorites) ? favorites.filter((fav) => fav !== id) : [];
    set({ figures: newFigures, favorites: newFavorites });
    try {
      await storage.set('figures', newFigures);
      storage.set('favorites_figures', newFavorites);
      void useAppStore.getState().markLocalDirty?.();
    } catch (err) {
      console.error('WARN Failed to save figures:', err);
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
    storage.set('favorites_figures', newFavorites);
    void useAppStore.getState().markLocalDirty?.();
  },

  // Actions - Selection
  setSelected: (id) => set({ selected: id }),

  // Actions - Filters
  setQuery: (query) => set({ query }),
  setFavOnly: (favOnly) => set({ favOnly }),
  setYearMin: (yearMin) => set({ yearMin }),
  setYearMax: (yearMax) => set({ yearMax }),
  setFigBrandFilter: (filter) => set({ figBrandFilter: filter }),
  setFigLineFilter: (filter) => set({ figLineFilter: filter }),
  setFigSeriesFilter: (filter) => set({ figSeriesFilter: filter }),
  setFigCharacterFilter: (filter) => set({ figCharacterFilter: filter }),
  setFigScaleFilter: (filter) => set({ figScaleFilter: filter }),
  setFigMaterialFilter: (filter) => set({ figMaterialFilter: filter }),
  setFigCategoryFilter: (filter) => set({ figCategoryFilter: filter }),
  setFigConditionFilter: (filter) => set({ figConditionFilter: filter }),
  setFigPurchaseTypeFilter: (filter) => set({ figPurchaseTypeFilter: filter }),
  setFigBoxStateFilter: (filter) => set({ figBoxStateFilter: filter }),
  setFigAccessoryStateFilter: (filter) => set({ figAccessoryStateFilter: filter }),
  setSortKey: (sortKey) => set({ sortKey }),

  clearAllFilters: () =>
    set({
      query: '',
      favOnly: false,
      yearMin: '',
      yearMax: '',
      figBrandFilter: '',
      figLineFilter: '',
      figSeriesFilter: '',
      figCharacterFilter: '',
      figScaleFilter: '',
      figMaterialFilter: '',
      figCategoryFilter: '',
      figConditionFilter: '',
      figPurchaseTypeFilter: '',
      figBoxStateFilter: '',
      figAccessoryStateFilter: '',
      searchField: null,
    }),

  // Actions - UI
  setView: (view) => set({ view }),
  setViewMode: (viewMode) => {
    set({ viewMode });
    storage.set('ui.viewmode.figures', viewMode);
  },
  setFiltersOpen: (filtersOpen) => set({ filtersOpen }),
  setSearchField: (searchField) => set({ searchField }),
  setShowFigureSimilar: (show) => set({ showFigureSimilar: show }),

  // Actions - Custom Fields
  setCustomFields: (customFields) => {
    set({ customFields });
    storage.set('customFields_figures', customFields);
  },

  getFieldDefinitions: () => {
    const { customFields } = get();
    return mergeFieldDefinitions('figures', customFields);
  },

  // Hydration
  hydrate: async () => {
    const figures = await storage.get('figures', []);
    const favorites = await storage.get('favorites_figures', []);
    const viewMode = await storage.get('ui.viewmode.figures', 'list');
    const customFields = await storage.get('customFields_figures', []);

    set({
      figures,
      favorites,
      viewMode,
      customFields: Array.isArray(customFields) ? customFields : [],
    });
  },
}));
