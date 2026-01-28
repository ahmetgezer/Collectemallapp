import React from 'react';
import { useModelCarsStore } from '../../../store';

/**
 * Model Cars koleksiyonu için custom hook
 */
export const useModelCars = () => {
  const modelCarsAll = useModelCarsStore((state) => state.modelCars);
  const setModelCars = useModelCarsStore((state) => state.setModelCars);
  const addModelCar = useModelCarsStore((state) => state.addModelCar);
  const updateModelCar = useModelCarsStore((state) => state.updateModelCar);
  const deleteModelCar = useModelCarsStore((state) => state.deleteModelCar);

  const isSoftDeleted = (item) => {
    const deletedAt = Number(item?.deletedAt || 0);
    return Number.isFinite(deletedAt) && deletedAt > 0;
  };

  const modelCars = React.useMemo(
    () => modelCarsAll.filter((item) => !isSoftDeleted(item)),
    [modelCarsAll]
  );

  return {
    modelCars,
    modelCarsAll,
    setModelCars,
    addModelCar,
    updateModelCar,
    deleteModelCar,
  };
};

/**
 * Model Cars favorites için hook
 */
export const useModelCarsFavorites = () => {
  const favorites = useModelCarsStore((state) => state.favorites);
  const toggleFavorite = useModelCarsStore((state) => state.toggleFavorite);

  return {
    favorites,
    toggleFavorite,
    isFavorite: (id) => favorites.includes(id),
  };
};

/**
 * Model Cars filters için hook
 */
export const useModelCarsFilters = () => {
  const filters = useModelCarsStore((state) => ({
    query: state.query,
    favOnly: state.favOnly,
    brand: state.brand,
    series: state.series,
    scale: state.scale,
    color: state.color,
    condition: state.condition,
    purchaseType: state.purchaseType,
    packaging: state.packaging,
    yearMin: state.yearMin,
    yearMax: state.yearMax,
    sortKey: state.sortKey,
  }));

  const setQuery = useModelCarsStore((state) => state.setQuery);
  const setFavOnly = useModelCarsStore((state) => state.setFavOnly);
  const setBrand = useModelCarsStore((state) => state.setBrand);
  const setSeries = useModelCarsStore((state) => state.setSeries);
  const setScale = useModelCarsStore((state) => state.setScale);
  const setColor = useModelCarsStore((state) => state.setColor);
  const setCondition = useModelCarsStore((state) => state.setCondition);
  const setPurchaseType = useModelCarsStore((state) => state.setPurchaseType);
  const setPackaging = useModelCarsStore((state) => state.setPackaging);
  const setYearMin = useModelCarsStore((state) => state.setYearMin);
  const setYearMax = useModelCarsStore((state) => state.setYearMax);
  const setSortKey = useModelCarsStore((state) => state.setSortKey);
  const clearAllFilters = useModelCarsStore((state) => state.clearAllFilters);

  return {
    filters,
    setQuery,
    setFavOnly,
    setBrand,
    setSeries,
    setScale,
    setColor,
    setCondition,
    setPurchaseType,
    setPackaging,
    setYearMin,
    setYearMax,
    setSortKey,
    clearAllFilters,
  };
};

/**
 * Model Cars UI state için hook
 */
export const useModelCarsUI = () => {
  const view = useModelCarsStore((state) => state.view);
  const viewMode = useModelCarsStore((state) => state.viewMode);
  const filtersOpen = useModelCarsStore((state) => state.filtersOpen);
  const selected = useModelCarsStore((state) => state.selected);
  const editingModelCar = useModelCarsStore((state) => state.editingModelCar);
  const showModelCarSimilar = useModelCarsStore((state) => state.showModelCarSimilar);

  const setView = useModelCarsStore((state) => state.setView);
  const setViewMode = useModelCarsStore((state) => state.setViewMode);
  const setFiltersOpen = useModelCarsStore((state) => state.setFiltersOpen);
  const setSelected = useModelCarsStore((state) => state.setSelected);
  const setEditingModelCar = useModelCarsStore((state) => state.setEditingModelCar);
  const setShowModelCarSimilar = useModelCarsStore((state) => state.setShowModelCarSimilar);

  return {
    view,
    viewMode,
    filtersOpen,
    selected,
    editingModelCar,
    showModelCarSimilar,
    setView,
    setViewMode,
    setFiltersOpen,
    setSelected,
    setEditingModelCar,
    setShowModelCarSimilar,
  };
};

/**
 * Barcode scan data için hook
 */
export const useModelCarScanner = () => {
  const scannedCarData = useModelCarsStore((state) => state.scannedCarData);
  const setScannedCarData = useModelCarsStore((state) => state.setScannedCarData);

  return {
    scannedCarData,
    setScannedCarData,
    clearScannedData: () => setScannedCarData(null),
  };
};

/**
 * Selected model car için hook
 */
export const useSelectedModelCar = () => {
  const modelCars = useModelCarsStore((state) => state.modelCars);
  const selected = useModelCarsStore((state) => state.selected);

  const selectedCar = modelCars.find((car) => car.id === selected);

  return selectedCar || null;
};
