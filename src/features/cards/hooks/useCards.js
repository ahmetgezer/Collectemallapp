import React from 'react';
import { useCardsStore } from '../../../store';

export const useCards = () => {
  const cardsAll = useCardsStore((state) => state.cards);
  const setCards = useCardsStore((state) => state.setCards);
  const addCard = useCardsStore((state) => state.addCard);
  const updateCard = useCardsStore((state) => state.updateCard);
  const deleteCard = useCardsStore((state) => state.deleteCard);

  const isSoftDeleted = (item) => {
    const deletedAt = Number(item?.deletedAt || 0);
    return Number.isFinite(deletedAt) && deletedAt > 0;
  };

  const cards = React.useMemo(() => cardsAll.filter((item) => !isSoftDeleted(item)), [cardsAll]);

  return {
    cards,
    cardsAll,
    setCards,
    addCard,
    updateCard,
    deleteCard,
  };
};

export const useCardsFavorites = () => {
  const favorites = useCardsStore((state) => state.favorites);
  const toggleFavorite = useCardsStore((state) => state.toggleFavorite);

  return {
    favorites,
    toggleFavorite,
    isFavorite: (id) => favorites.includes(id),
  };
};

export const useCardsFilters = () => {
  const query = useCardsStore((state) => state.query);
  const favOnly = useCardsStore((state) => state.favOnly);
  const gameFilter = useCardsStore((state) => state.gameFilter);
  const setFilter = useCardsStore((state) => state.setFilter);
  const rarityFilter = useCardsStore((state) => state.rarityFilter);
  const conditionFilter = useCardsStore((state) => state.conditionFilter);
  const gradedFilter = useCardsStore((state) => state.gradedFilter);
  const sortKey = useCardsStore((state) => state.sortKey);

  const filters = React.useMemo(
    () => ({
      query,
      favOnly,
      gameFilter,
      setFilter,
      rarityFilter,
      conditionFilter,
      gradedFilter,
      sortKey,
    }),
    [query, favOnly, gameFilter, setFilter, rarityFilter, conditionFilter, gradedFilter, sortKey]
  );

  const setQuery = useCardsStore((state) => state.setQuery);
  const setFavOnly = useCardsStore((state) => state.setFavOnly);
  const setGameFilter = useCardsStore((state) => state.setGameFilter);
  const setSetFilter = useCardsStore((state) => state.setSetFilter);
  const setRarityFilter = useCardsStore((state) => state.setRarityFilter);
  const setConditionFilter = useCardsStore((state) => state.setConditionFilter);
  const setGradedFilter = useCardsStore((state) => state.setGradedFilter);
  const setSortKey = useCardsStore((state) => state.setSortKey);
  const clearAllFilters = useCardsStore((state) => state.clearAllFilters);

  return {
    filters,
    setQuery,
    setFavOnly,
    setGameFilter,
    setSetFilter,
    setRarityFilter,
    setConditionFilter,
    setGradedFilter,
    setSortKey,
    clearAllFilters,
  };
};

export const useCardsUI = () => {
  const view = useCardsStore((state) => state.view);
  const viewMode = useCardsStore((state) => state.viewMode);
  const filtersOpen = useCardsStore((state) => state.filtersOpen);
  const selected = useCardsStore((state) => state.selected);
  const editingCard = useCardsStore((state) => state.editingCard);

  const setView = useCardsStore((state) => state.setView);
  const setViewMode = useCardsStore((state) => state.setViewMode);
  const setFiltersOpen = useCardsStore((state) => state.setFiltersOpen);
  const setSelected = useCardsStore((state) => state.setSelected);
  const setEditingCard = useCardsStore((state) => state.setEditingCard);

  return {
    view,
    viewMode,
    filtersOpen,
    selected,
    editingCard,
    setView,
    setViewMode,
    setFiltersOpen,
    setSelected,
    setEditingCard,
  };
};

export const useSelectedCard = () => {
  const cards = useCardsStore((state) => state.cards);
  const selected = useCardsStore((state) => state.selected);
  const selectedCard = cards.find((item) => item.id === selected);
  return selectedCard || null;
};
