import { create } from 'zustand';
import { mergeFieldDefinitions } from '../../utils/customFieldsManager';
import { storage } from '../../utils/storage';
import { useAppStore } from './appSlice';

// Model Cars koleksiyonu için Zustand slice
export const useModelCarsStore = create((set, get) => ({
  // State
  modelCars: [],
  favorites: [],
  selected: null,
  scannedCarData: null,
  customFields: [], // Custom field definitions

  // Filters
  query: '',
  favOnly: false,
  yearMin: '',
  yearMax: '',
  mcBrandFilter: '',
  mcLineFilter: '',
  mcSeriesFilter: '',
  mcScaleFilter: '',
  mcCategoryFilter: '',
  mcMaterialFilter: '',
  mcConditionFilter: '',
  mcCardStateFilter: '',
  mcPurchaseTypeFilter: '',
  sortKey: 'date_desc',

  // UI State
  view: 'modelcars_home',
  viewMode: 'list',
  filtersOpen: false,
  searchField: null,
  showModelCarSimilar: false,

  // Actions - Collection Management
  setModelCars: (modelCars) => set({ modelCars }),

  addModelCar: async (modelCar) => {
    const { modelCars } = get();
    const newModelCars = [...modelCars, modelCar];
    set({ modelCars: newModelCars });
    try {
      await storage.set('model_cars', newModelCars);
      void useAppStore.getState().markLocalDirty?.();
      void useAppStore.getState().markLocalDirty?.();
      void useAppStore.getState().trackItemUpsert('modelcars', modelCar, null);
    } catch (err) {
      console.error('❌ Failed to save model cars:', err);
    }
  },

  updateModelCar: async (id, updates) => {
    const { modelCars } = get();
    const prev = modelCars.find((item) => item.id === id) || null;
    const newModelCars = modelCars.map((item) => (item.id === id ? { ...item, ...updates } : item));
    set({ modelCars: newModelCars });
    try {
      await storage.set('model_cars', newModelCars);
      void useAppStore.getState().markLocalDirty?.();
      const next = newModelCars.find((item) => item.id === id) || null;
      if (next) void useAppStore.getState().trackItemUpsert('modelcars', next, prev);
    } catch (err) {
      console.error('❌ Failed to save model cars:', err);
    }
  },
  deleteModelCar: async (id) => {
    const { modelCars, favorites } = get();
    const now = Date.now();
    const newModelCars = modelCars.map((item) =>
      item.id === id ? { ...item, deletedAt: now, updatedAt: now } : item
    );
    const newFavorites = Array.isArray(favorites) ? favorites.filter((fav) => fav !== id) : [];
    set({ modelCars: newModelCars, favorites: newFavorites });
    try {
      await storage.set('model_cars', newModelCars);
      storage.set('favorites_modelcars', newFavorites);
      void useAppStore.getState().markLocalDirty?.();
    } catch (err) {
      console.error('WARN Failed to save model cars:', err);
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
    storage.set('favorites_modelcars', newFavorites);
    void useAppStore.getState().markLocalDirty?.();
  },

  // Actions - Selection & Scan
  setSelected: (id) => set({ selected: id }),
  setScannedCarData: (data) => set({ scannedCarData: data }),

  // Actions - Filters
  setQuery: (query) => set({ query }),
  setFavOnly: (favOnly) => set({ favOnly }),
  setYearMin: (yearMin) => set({ yearMin }),
  setYearMax: (yearMax) => set({ yearMax }),
  setMcBrandFilter: (filter) => set({ mcBrandFilter: filter }),
  setMcLineFilter: (filter) => set({ mcLineFilter: filter }),
  setMcSeriesFilter: (filter) => set({ mcSeriesFilter: filter }),
  setMcScaleFilter: (filter) => set({ mcScaleFilter: filter }),
  setMcCategoryFilter: (filter) => set({ mcCategoryFilter: filter }),
  setMcMaterialFilter: (filter) => set({ mcMaterialFilter: filter }),
  setMcConditionFilter: (filter) => set({ mcConditionFilter: filter }),
  setMcCardStateFilter: (filter) => set({ mcCardStateFilter: filter }),
  setMcPurchaseTypeFilter: (filter) => set({ mcPurchaseTypeFilter: filter }),
  setSortKey: (sortKey) => set({ sortKey }),

  clearAllFilters: () =>
    set({
      query: '',
      favOnly: false,
      yearMin: '',
      yearMax: '',
      mcBrandFilter: '',
      mcLineFilter: '',
      mcSeriesFilter: '',
      mcScaleFilter: '',
      mcCategoryFilter: '',
      mcMaterialFilter: '',
      mcConditionFilter: '',
      mcCardStateFilter: '',
      mcPurchaseTypeFilter: '',
      searchField: null,
    }),

  // Actions - UI
  setView: (view) => set({ view }),
  setViewMode: (viewMode) => {
    set({ viewMode });
    storage.set('ui.viewmode.modelcars', viewMode);
  },
  setFiltersOpen: (filtersOpen) => set({ filtersOpen }),
  setSearchField: (searchField) => set({ searchField }),
  setShowModelCarSimilar: (show) => set({ showModelCarSimilar: show }),

  // Actions - Custom Fields
  setCustomFields: (customFields) => {
    set({ customFields });
    storage.set('customFields_modelcars', customFields);
  },

  getFieldDefinitions: () => {
    const { customFields } = get();
    return mergeFieldDefinitions('modelcars', customFields);
  },

  // Hydration
  hydrate: async () => {
    const modelCars = await storage.get('model_cars', []);
    const favorites = await storage.get('favorites_modelcars', []);
    const viewMode = await storage.get('ui.viewmode.modelcars', 'list');
    const customFields = await storage.get('customFields_modelcars', []);

    set({
      modelCars,
      favorites,
      viewMode,
      customFields: Array.isArray(customFields) ? customFields : [],
    });
  },
}));
