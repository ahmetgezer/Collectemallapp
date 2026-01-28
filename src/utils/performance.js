import React, { useCallback, useMemo, useState, useEffect } from 'react';

/**
 * Performance optimization utilities
 */

/**
 * Debounce function - delays execution until after wait time
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function} Debounced function
 */
export function debounce(func, wait = 300) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function - limits execution frequency
 * @param {Function} func - Function to throttle
 * @param {number} limit - Minimum time between calls in ms
 * @returns {Function} Throttled function
 */
export function throttle(func, limit = 300) {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Memoize function results
 * @param {Function} fn - Function to memoize
 * @returns {Function} Memoized function
 */
export function memoize(fn) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
}

/**
 * Chunk array into smaller arrays
 * @param {Array} array - Array to chunk
 * @param {number} size - Chunk size
 * @returns {Array} Chunked array
 */
export function chunkArray(array, size = 10) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * Batch async operations
 * @param {Array} items - Items to process
 * @param {Function} operation - Async operation for each item
 * @param {number} batchSize - Batch size
 * @returns {Promise<Array>} Results
 */
export async function batchAsync(items, operation, batchSize = 5) {
  const results = [];
  const chunks = chunkArray(items, batchSize);

  for (const chunk of chunks) {
    const chunkResults = await Promise.all(chunk.map(operation));
    results.push(...chunkResults);
  }

  return results;
}

/**
 * React hook for debounced value
 * @param {any} value - Value to debounce
 * @param {number} delay - Delay in ms
 * @returns {any} Debounced value
 */
export function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = React.useState(value);

  React.useEffect(() => {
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
 * Lazy load images with placeholder
 * @param {string} uri - Image URI
 * @returns {object} Image source with placeholder
 */
export function useLazyImage(uri) {
  const [loaded, setLoaded] = React.useState(false);

  return useMemo(
    () => ({
      source: loaded ? { uri } : null,
      onLoad: () => setLoaded(true),
      placeholder: !loaded,
    }),
    [uri, loaded]
  );
}

/**
 * Optimize FlatList rendering
 */
export const listOptimizationProps = {
  removeClippedSubviews: true,
  maxToRenderPerBatch: 10,
  updateCellsBatchingPeriod: 50,
  initialNumToRender: 10,
  windowSize: 5,
  getItemLayout: (data, index) => ({
    length: 100, // Average item height
    offset: 100 * index,
    index,
  }),
};

/**
 * Memoized item key extractor for FlatList
 */
export const createKeyExtractor = () =>
  useCallback(
    (item, index) => item.id?.toString() || item.isbn?.toString() || index.toString(),
    []
  );

export default {
  debounce,
  throttle,
  memoize,
  chunkArray,
  batchAsync,
  useDebounce,
  useLazyImage,
  listOptimizationProps,
  createKeyExtractor,
};
