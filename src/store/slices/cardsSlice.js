import { create } from 'zustand';
import { mergeFieldDefinitions } from '../../utils/customFieldsManager';
import { storage } from '../../utils/storage';
import { useAppStore } from './appSlice';

const ensureCardId = (item, index = 0) => {
  if (!item || typeof item !== 'object') return item;
  if (item.id) return item;
  const basis =
    item.cardNumber ||
    item.collectorNumber ||
    item.createdAt ||
    item.updatedAt ||
    `${item.cardName || item.name || 'card'}-${index}`;
  return { ...item, id: `card-${String(basis)}` };
};

const normalizeCardsArray = (items) =>
  Array.isArray(items) ? items.map((it, idx) => ensureCardId(it, idx)) : [];

export const useCardsStore = create((set, get) => ({
  cards: [],
  favorites: [],
  selected: null,
  editingCard: null,
  customFields: [],

  query: '',
  favOnly: false,
  gameFilter: '',
  setFilter: '',
  rarityFilter: '',
  conditionFilter: '',
  gradedFilter: '',
  sortKey: 'date_desc',

  view: 'cards_home',
  viewMode: 'list',
  filtersOpen: false,
  searchField: null,

  setCards: (cards) => set({ cards: normalizeCardsArray(cards) }),

  addCard: async (cardItem) => {
    const { cards } = get();
    const now = Date.now();
    const item = ensureCardId(
      {
        ...(cardItem || {}),
        collectionType: 'cards',
        createdAt: cardItem?.createdAt || now,
        updatedAt: now,
      },
      cards.length
    );
    const next = [...cards, item];
    set({ cards: next });
    try {
      await storage.set('cards', next);
      void useAppStore.getState().markLocalDirty?.();
    } catch (err) {
      console.error('WARN Failed to save cards:', err);
    }
  },

  updateCard: async (id, updates) => {
    const { cards } = get();
    const next = cards.map((item) =>
      item.id === id ? { ...item, ...updates, collectionType: 'cards', updatedAt: Date.now() } : item
    );
    set({ cards: next });
    try {
      await storage.set('cards', next);
      void useAppStore.getState().markLocalDirty?.();
    } catch (err) {
      console.error('WARN Failed to update cards:', err);
    }
  },

  deleteCard: async (id) => {
    const { cards, favorites } = get();
    const now = Date.now();
    const next = cards.map((item) => (item.id === id ? { ...item, deletedAt: now, updatedAt: now } : item));
    const nextFavorites = Array.isArray(favorites) ? favorites.filter((fav) => fav !== id) : [];
    set({ cards: next, favorites: nextFavorites });
    try {
      await storage.set('cards', next);
      await storage.set('favorites_cards', nextFavorites);
      void useAppStore.getState().markLocalDirty?.();
    } catch (err) {
      console.error('WARN Failed to delete card:', err);
    }
  },

  setFavorites: (favorites) => set({ favorites: Array.isArray(favorites) ? favorites : [] }),

  toggleFavorite: (id) => {
    const { favorites } = get();
    const next = favorites.includes(id)
      ? favorites.filter((fav) => fav !== id)
      : [...favorites, id];
    set({ favorites: next });
    storage.set('favorites_cards', next);
    void useAppStore.getState().markLocalDirty?.();
  },

  setSelected: (id) => set({ selected: id }),
  setEditingCard: (card) => set({ editingCard: card }),

  setQuery: (query) => set({ query }),
  setFavOnly: (favOnly) => set({ favOnly }),
  setGameFilter: (gameFilter) => set({ gameFilter }),
  setSetFilter: (setFilter) => set({ setFilter }),
  setRarityFilter: (rarityFilter) => set({ rarityFilter }),
  setConditionFilter: (conditionFilter) => set({ conditionFilter }),
  setGradedFilter: (gradedFilter) => set({ gradedFilter }),
  setSortKey: (sortKey) => set({ sortKey }),

  clearAllFilters: () =>
    set({
      query: '',
      favOnly: false,
      gameFilter: '',
      setFilter: '',
      rarityFilter: '',
      conditionFilter: '',
      gradedFilter: '',
      searchField: null,
    }),

  setView: (view) => set({ view }),
  setViewMode: (viewMode) => {
    set({ viewMode });
    storage.set('ui.viewmode.cards', viewMode);
  },
  setFiltersOpen: (filtersOpen) => set({ filtersOpen }),
  setSearchField: (searchField) => set({ searchField }),

  setCustomFields: (customFields) => {
    set({ customFields: Array.isArray(customFields) ? customFields : [] });
    storage.set('customFields_cards', customFields);
  },

  getFieldDefinitions: () => {
    const { customFields } = get();
    return mergeFieldDefinitions('cards', customFields);
  },

  hydrate: async () => {
    try {
      const cards = normalizeCardsArray(await storage.get('cards', []))
        .filter(Boolean)
        .map((it) => ({ ...it, collectionType: 'cards' }));
      const favorites = await storage.get('favorites_cards', []);
      const viewMode = await storage.get('ui.viewmode.cards', 'list');
      const customFields = await storage.get('customFields_cards', []);

      set({
        cards,
        favorites: Array.isArray(favorites) ? favorites : [],
        viewMode,
        customFields: Array.isArray(customFields) ? customFields : [],
      });
    } catch (err) {
      console.error('WARN Cards hydration error:', err);
      set({ cards: [], favorites: [], customFields: [] });
    }
  },
}));

