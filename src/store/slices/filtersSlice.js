// Filter & sort state slice (invisible optimization to reduce render triggers)
import { create } from 'zustand';
import { storage } from '../../utils/storage';

export const useFiltersStore = create((set) => ({
  // Saved filters
  savedFilters: [], // [{ id, name, type, filters }]
  activeSavedFilterId: null,

  // Search & Query
  query: '',
  searchField: 'all',
  searchOpen: false,

  // Common Filters
  favOnly: false,
  yearMin: null,
  yearMax: null,
  sortKey: 'date_desc',

  // Comics Filters
  publisherFilter: '',
  authorFilter: '',
  artistFilter: '',
  categoryFilter: '',
  formatFilter: '',
  conditionFilter: '',
  readFilter: '',

  // Figures Filters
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

  // Model Cars Filters
  mcBrandFilter: '',
  mcLineFilter: '',
  mcSeriesFilter: '',
  mcScaleFilter: '',
  mcMaterialFilter: '',
  mcCategoryFilter: '',
  mcConditionFilter: '',
  mcCardStateFilter: '',
  mcPurchaseTypeFilter: '',

  // Actions - Search
  setQuery: (query) => set({ query }),
  setSearchField: (field) => set({ searchField: field }),
  setSearchOpen: (open) => set({ searchOpen: open }),

  // Actions - Saved Filters
  addSavedFilter: (name, filters, type = 'comics') =>
    set((state) => {
      const id = Date.now().toString();
      const next = [...state.savedFilters, { id, name, type, filters }];
      storage.set('filters:saved', next);
      return { savedFilters: next, activeSavedFilterId: id };
    }),
  updateSavedFilter: (id, patch) =>
    set((state) => {
      const next = state.savedFilters.map((f) => (f.id === id ? { ...f, ...patch } : f));
      storage.set('filters:saved', next);
      return { savedFilters: next };
    }),
  removeSavedFilter: (id) =>
    set((state) => {
      const next = state.savedFilters.filter((f) => f.id !== id);
      storage.set('filters:saved', next);
      return {
        savedFilters: next,
        activeSavedFilterId: state.activeSavedFilterId === id ? null : state.activeSavedFilterId,
      };
    }),
  loadSavedFilters: async () => {
    const saved = (await storage.get('filters:saved', [])) || [];
    set({ savedFilters: saved });
  },
  applySavedFilter: (id) =>
    set((state) => {
      const found = state.savedFilters.find((f) => f.id === id);
      if (!found) return {};
      const { filters } = found;
      // Apply filters based on type; fall back to comics keys
      return {
        ...filters,
        activeSavedFilterId: id,
      };
    }),
  clearActiveSavedFilter: () => set({ activeSavedFilterId: null }),

  // Actions - Common
  setFavOnly: (favOnly) => set({ favOnly }),
  setYearMin: (yearMin) => set({ yearMin }),
  setYearMax: (yearMax) => set({ yearMax }),
  setSortKey: (sortKey) => set({ sortKey }),

  // Actions - Comics
  setPublisherFilter: (val) => set({ publisherFilter: val }),
  setAuthorFilter: (val) => set({ authorFilter: val }),
  setArtistFilter: (val) => set({ artistFilter: val }),
  setCategoryFilter: (val) => set({ categoryFilter: val }),
  setFormatFilter: (val) => set({ formatFilter: val }),
  setConditionFilter: (val) => set({ conditionFilter: val }),
  setReadFilter: (val) => set({ readFilter: val }),

  // Actions - Figures
  setFigBrandFilter: (val) => set({ figBrandFilter: val }),
  setFigLineFilter: (val) => set({ figLineFilter: val }),
  setFigSeriesFilter: (val) => set({ figSeriesFilter: val }),
  setFigCharacterFilter: (val) => set({ figCharacterFilter: val }),
  setFigScaleFilter: (val) => set({ figScaleFilter: val }),
  setFigMaterialFilter: (val) => set({ figMaterialFilter: val }),
  setFigCategoryFilter: (val) => set({ figCategoryFilter: val }),
  setFigConditionFilter: (val) => set({ figConditionFilter: val }),
  setFigPurchaseTypeFilter: (val) => set({ figPurchaseTypeFilter: val }),
  setFigBoxStateFilter: (val) => set({ figBoxStateFilter: val }),
  setFigAccessoryStateFilter: (val) => set({ figAccessoryStateFilter: val }),

  // Actions - Model Cars
  setMcBrandFilter: (val) => set({ mcBrandFilter: val }),
  setMcLineFilter: (val) => set({ mcLineFilter: val }),
  setMcSeriesFilter: (val) => set({ mcSeriesFilter: val }),
  setMcScaleFilter: (val) => set({ mcScaleFilter: val }),
  setMcMaterialFilter: (val) => set({ mcMaterialFilter: val }),
  setMcCategoryFilter: (val) => set({ mcCategoryFilter: val }),
  setMcConditionFilter: (val) => set({ mcConditionFilter: val }),
  setMcCardStateFilter: (val) => set({ mcCardStateFilter: val }),
  setMcPurchaseTypeFilter: (val) => set({ mcPurchaseTypeFilter: val }),

  // Reset all filters
  resetFilters: () =>
    set({
      activeSavedFilterId: null,
      query: '',
      searchField: 'all',
      favOnly: false,
      yearMin: null,
      yearMax: null,
      sortKey: 'date_desc',
      publisherFilter: '',
      authorFilter: '',
      artistFilter: '',
      categoryFilter: '',
      formatFilter: '',
      conditionFilter: '',
      readFilter: '',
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
      mcBrandFilter: '',
      mcLineFilter: '',
      mcSeriesFilter: '',
      mcScaleFilter: '',
      mcMaterialFilter: '',
      mcCategoryFilter: '',
      mcConditionFilter: '',
      mcCardStateFilter: '',
      mcPurchaseTypeFilter: '',
    }),
}));
