import React from 'react';
import { useFiguresStore } from '../../../store';

/**
 * Figures koleksiyonu için custom hook
 */
export const useFigures = () => {
  const figuresAll = useFiguresStore((state) => state.figures);
  const setFigures = useFiguresStore((state) => state.setFigures);
  const addFigure = useFiguresStore((state) => state.addFigure);
  const updateFigure = useFiguresStore((state) => state.updateFigure);
  const deleteFigure = useFiguresStore((state) => state.deleteFigure);

  const isSoftDeleted = (item) => {
    const deletedAt = Number(item?.deletedAt || 0);
    return Number.isFinite(deletedAt) && deletedAt > 0;
  };

  const figures = React.useMemo(
    () => figuresAll.filter((item) => !isSoftDeleted(item)),
    [figuresAll]
  );

  return {
    figures,
    figuresAll,
    setFigures,
    addFigure,
    updateFigure,
    deleteFigure,
  };
};

/**
 * Figures favorites için hook
 */
export const useFiguresFavorites = () => {
  const favorites = useFiguresStore((state) => state.favorites);
  const toggleFavorite = useFiguresStore((state) => state.toggleFavorite);

  return {
    favorites,
    toggleFavorite,
    isFavorite: (id) => favorites.includes(id),
  };
};

/**
 * Figures filters için hook
 */
export const useFiguresFilters = () => {
  const filters = useFiguresStore((state) => ({
    query: state.query,
    favOnly: state.favOnly,
    brand: state.brand,
    line: state.line,
    series: state.series,
    character: state.character,
    scale: state.scale,
    material: state.material,
    category: state.category,
    condition: state.condition,
    purchaseType: state.purchaseType,
    boxState: state.boxState,
    accessoryState: state.accessoryState,
    sortKey: state.sortKey,
  }));

  const setQuery = useFiguresStore((state) => state.setQuery);
  const setFavOnly = useFiguresStore((state) => state.setFavOnly);
  const setBrand = useFiguresStore((state) => state.setBrand);
  const setLine = useFiguresStore((state) => state.setLine);
  const setSeries = useFiguresStore((state) => state.setSeries);
  const setCharacter = useFiguresStore((state) => state.setCharacter);
  const setScale = useFiguresStore((state) => state.setScale);
  const setMaterial = useFiguresStore((state) => state.setMaterial);
  const setCategory = useFiguresStore((state) => state.setCategory);
  const setCondition = useFiguresStore((state) => state.setCondition);
  const setPurchaseType = useFiguresStore((state) => state.setPurchaseType);
  const setBoxState = useFiguresStore((state) => state.setBoxState);
  const setAccessoryState = useFiguresStore((state) => state.setAccessoryState);
  const setSortKey = useFiguresStore((state) => state.setSortKey);
  const clearAllFilters = useFiguresStore((state) => state.clearAllFilters);

  return {
    filters,
    setQuery,
    setFavOnly,
    setBrand,
    setLine,
    setSeries,
    setCharacter,
    setScale,
    setMaterial,
    setCategory,
    setCondition,
    setPurchaseType,
    setBoxState,
    setAccessoryState,
    setSortKey,
    clearAllFilters,
  };
};

/**
 * Figures UI state için hook
 */
export const useFiguresUI = () => {
  const view = useFiguresStore((state) => state.view);
  const viewMode = useFiguresStore((state) => state.viewMode);
  const filtersOpen = useFiguresStore((state) => state.filtersOpen);
  const selected = useFiguresStore((state) => state.selected);
  const editingFigure = useFiguresStore((state) => state.editingFigure);
  const showFigureSimilar = useFiguresStore((state) => state.showFigureSimilar);

  const setView = useFiguresStore((state) => state.setView);
  const setViewMode = useFiguresStore((state) => state.setViewMode);
  const setFiltersOpen = useFiguresStore((state) => state.setFiltersOpen);
  const setSelected = useFiguresStore((state) => state.setSelected);
  const setEditingFigure = useFiguresStore((state) => state.setEditingFigure);
  const setShowFigureSimilar = useFiguresStore((state) => state.setShowFigureSimilar);

  return {
    view,
    viewMode,
    filtersOpen,
    selected,
    editingFigure,
    showFigureSimilar,
    setView,
    setViewMode,
    setFiltersOpen,
    setSelected,
    setEditingFigure,
    setShowFigureSimilar,
  };
};

/**
 * Selected figure için hook
 */
export const useSelectedFigure = () => {
  const figures = useFiguresStore((state) => state.figures);
  const selected = useFiguresStore((state) => state.selected);

  const selectedFigure = figures.find((fig) => fig.id === selected);

  return selectedFigure || null;
};
