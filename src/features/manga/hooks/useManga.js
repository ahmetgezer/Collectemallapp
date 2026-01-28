import React from 'react';
import { useMangaStore } from '../../../store';

export const useManga = () => {
  const mangaAll = useMangaStore((state) => state.manga);
  const setManga = useMangaStore((state) => state.setManga);
  const addManga = useMangaStore((state) => state.addManga);
  const updateManga = useMangaStore((state) => state.updateManga);
  const deleteManga = useMangaStore((state) => state.deleteManga);

  const isSoftDeleted = (item) => {
    const deletedAt = Number(item?.deletedAt || 0);
    return Number.isFinite(deletedAt) && deletedAt > 0;
  };

  const manga = React.useMemo(() => mangaAll.filter((item) => !isSoftDeleted(item)), [mangaAll]);

  return {
    manga,
    mangaAll,
    setManga,
    addManga,
    updateManga,
    deleteManga,
  };
};

export const useMangaFavorites = () => {
  const favorites = useMangaStore((state) => state.favorites);
  const toggleFavorite = useMangaStore((state) => state.toggleFavorite);

  return {
    favorites,
    toggleFavorite,
    isFavorite: (id) => favorites.includes(id),
  };
};

export const useMangaFilters = () => {
  const filters = useMangaStore((state) => ({
    query: state.query,
    favOnly: state.favOnly,
    readFilter: state.readFilter,
    yearMin: state.yearMin,
    yearMax: state.yearMax,
    publisherFilter: state.publisherFilter,
    authorFilter: state.authorFilter,
    sortKey: state.sortKey,
  }));

  const setQuery = useMangaStore((state) => state.setQuery);
  const setFavOnly = useMangaStore((state) => state.setFavOnly);
  const setReadFilter = useMangaStore((state) => state.setReadFilter);
  const setYearMin = useMangaStore((state) => state.setYearMin);
  const setYearMax = useMangaStore((state) => state.setYearMax);
  const setPublisherFilter = useMangaStore((state) => state.setPublisherFilter);
  const setAuthorFilter = useMangaStore((state) => state.setAuthorFilter);
  const setSortKey = useMangaStore((state) => state.setSortKey);
  const clearAllFilters = useMangaStore((state) => state.clearAllFilters);

  return {
    filters,
    setQuery,
    setFavOnly,
    setReadFilter,
    setYearMin,
    setYearMax,
    setPublisherFilter,
    setAuthorFilter,
    setSortKey,
    clearAllFilters,
  };
};

export const useMangaUI = () => {
  const view = useMangaStore((state) => state.view);
  const viewMode = useMangaStore((state) => state.viewMode);
  const filtersOpen = useMangaStore((state) => state.filtersOpen);
  const selected = useMangaStore((state) => state.selected);
  const editingManga = useMangaStore((state) => state.editingManga);

  const setView = useMangaStore((state) => state.setView);
  const setViewMode = useMangaStore((state) => state.setViewMode);
  const setFiltersOpen = useMangaStore((state) => state.setFiltersOpen);
  const setSelected = useMangaStore((state) => state.setSelected);
  const setEditingManga = useMangaStore((state) => state.setEditingManga);

  return {
    view,
    viewMode,
    filtersOpen,
    selected,
    editingManga,
    setView,
    setViewMode,
    setFiltersOpen,
    setSelected,
    setEditingManga,
  };
};

export const useSelectedManga = () => {
  const manga = useMangaStore((state) => state.manga);
  const selected = useMangaStore((state) => state.selected);

  const selectedManga = manga.find((item) => item.id === selected || item.isbn === selected);
  return selectedManga || null;
};
