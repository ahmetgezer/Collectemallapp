import React from 'react';
import { useComicsStore } from '../../../store';

/**
 * Comics koleksiyonu için custom hook
 * Zustand store'u shallow comparison ile sarmalayarak
 * gereksiz re-render'ları önler
 */
export const useComics = () => {
  const collectionAll = useComicsStore((state) => state.collection);
  const setCollection = useComicsStore((state) => state.setCollection);
  const addComic = useComicsStore((state) => state.addComic);
  const updateComic = useComicsStore((state) => state.updateComic);
  const deleteComic = useComicsStore((state) => state.deleteComic);

  const isSoftDeleted = (item) => {
    const deletedAt = Number(item?.deletedAt || 0);
    return Number.isFinite(deletedAt) && deletedAt > 0;
  };

  const collection = React.useMemo(
    () => collectionAll.filter((item) => !isSoftDeleted(item)),
    [collectionAll]
  );

  return {
    collection,
    collectionAll,
    setCollection,
    addComic,
    updateComic,
    deleteComic,
  };
};

/**
 * Comics favorites için hook
 */
export const useComicsFavorites = () => {
  const favorites = useComicsStore((state) => state.favorites);
  const toggleFavorite = useComicsStore((state) => state.toggleFavorite);

  return {
    favorites,
    toggleFavorite,
    isFavorite: (id) => favorites.includes(id),
  };
};

/**
 * Comics filters için hook
 */
export const useComicsFilters = () => {
  const filters = useComicsStore((state) => ({
    query: state.query,
    favOnly: state.favOnly,
    readFilter: state.readFilter,
    yearMin: state.yearMin,
    yearMax: state.yearMax,
    publisherFilter: state.publisherFilter,
    authorFilter: state.authorFilter,
    artistFilter: state.artistFilter,
    categoryFilter: state.categoryFilter,
    formatFilter: state.formatFilter,
    conditionFilter: state.conditionFilter,
    sortKey: state.sortKey,
  }));

  const setQuery = useComicsStore((state) => state.setQuery);
  const setFavOnly = useComicsStore((state) => state.setFavOnly);
  const setReadFilter = useComicsStore((state) => state.setReadFilter);
  const setYearMin = useComicsStore((state) => state.setYearMin);
  const setYearMax = useComicsStore((state) => state.setYearMax);
  const setPublisherFilter = useComicsStore((state) => state.setPublisherFilter);
  const setAuthorFilter = useComicsStore((state) => state.setAuthorFilter);
  const setArtistFilter = useComicsStore((state) => state.setArtistFilter);
  const setCategoryFilter = useComicsStore((state) => state.setCategoryFilter);
  const setFormatFilter = useComicsStore((state) => state.setFormatFilter);
  const setConditionFilter = useComicsStore((state) => state.setConditionFilter);
  const setSortKey = useComicsStore((state) => state.setSortKey);
  const clearAllFilters = useComicsStore((state) => state.clearAllFilters);

  return {
    filters,
    setQuery,
    setFavOnly,
    setReadFilter,
    setYearMin,
    setYearMax,
    setPublisherFilter,
    setAuthorFilter,
    setArtistFilter,
    setCategoryFilter,
    setFormatFilter,
    setConditionFilter,
    setSortKey,
    clearAllFilters,
  };
};

/**
 * Comics UI state için hook
 */
export const useComicsUI = () => {
  const view = useComicsStore((state) => state.view);
  const viewMode = useComicsStore((state) => state.viewMode);
  const filtersOpen = useComicsStore((state) => state.filtersOpen);
  const selected = useComicsStore((state) => state.selected);
  const editingComic = useComicsStore((state) => state.editingComic);

  const setView = useComicsStore((state) => state.setView);
  const setViewMode = useComicsStore((state) => state.setViewMode);
  const setFiltersOpen = useComicsStore((state) => state.setFiltersOpen);
  const setSelected = useComicsStore((state) => state.setSelected);
  const setEditingComic = useComicsStore((state) => state.setEditingComic);

  return {
    view,
    viewMode,
    filtersOpen,
    selected,
    editingComic,
    setView,
    setViewMode,
    setFiltersOpen,
    setSelected,
    setEditingComic,
  };
};

/**
 * Selected comic için hook
 */
export const useSelectedComic = () => {
  const collection = useComicsStore((state) => state.collection);
  const selected = useComicsStore((state) => state.selected);

  const selectedComic = collection.find(
    (comic) => comic.id === selected || comic.isbn === selected
  );

  return selectedComic || null;
};
