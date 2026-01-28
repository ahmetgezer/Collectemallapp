// src/hooks/useOptimizedList.js - FlatList optimization hook

import { useCallback, useMemo, useRef, useState } from 'react';

/**
 * 📜 useOptimizedList - Optimizes FlatList performance
 *
 * Features:
 * - Virtualization settings
 * - Pagination
 * - Search optimization
 * - Memory management
 */
export function useOptimizedList(data = [], options = {}) {
  const {
    pageSize = 20,
    initialNumToRender = 10,
    maxToRenderPerBatch = 10,
    windowSize = 5,
    removeClippedSubviews = true,
  } = options;

  const [page, setPage] = useState(1);

  // Paginated data
  const paginatedData = useMemo(() => {
    return data.slice(0, page * pageSize);
  }, [data, page, pageSize]);

  // Load more handler
  const handleLoadMore = useCallback(() => {
    if (paginatedData.length < data.length) {
      setPage((p) => p + 1);
    }
  }, [paginatedData.length, data.length]);

  // Reset pagination
  const resetPagination = useCallback(() => {
    setPage(1);
  }, []);

  // FlatList optimization props
  const optimizationProps = useMemo(
    () => ({
      initialNumToRender,
      maxToRenderPerBatch,
      windowSize,
      removeClippedSubviews,
      updateCellsBatchingPeriod: 50,
      getItemLayout: null, // Set this if you know item height
      keyExtractor: (item, index) => item?.id?.toString() || index.toString(),
    }),
    [initialNumToRender, maxToRenderPerBatch, windowSize, removeClippedSubviews]
  );

  return {
    data: paginatedData,
    hasMore: paginatedData.length < data.length,
    loadMore: handleLoadMore,
    reset: resetPagination,
    optimizationProps,
  };
}

/**
 * 🔍 useDebounce - Debounce hook for search optimization
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useState(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * 🎯 useMemoizedCallback - Stable callback reference
 */
export function useMemoizedCallback(callback, dependencies = []) {
  return useCallback(callback, dependencies);
}

/**
 * 📊 useListPerformance - Performance monitoring for lists
 */
export function useListPerformance() {
  const [metrics, setMetrics] = useState({
    renderTime: 0,
    itemCount: 0,
    scrollVelocity: 0,
  });

  const startTime = useRef(Date.now());

  const trackRender = useCallback((itemCount) => {
    const renderTime = Date.now() - startTime.current;
    setMetrics((prev) => ({
      ...prev,
      renderTime,
      itemCount,
    }));
  }, []);

  const trackScroll = useCallback((velocity) => {
    setMetrics((prev) => ({
      ...prev,
      scrollVelocity: Math.abs(velocity),
    }));
  }, []);

  return {
    metrics,
    trackRender,
    trackScroll,
  };
}
