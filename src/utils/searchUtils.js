/**
 * searchUtils.js - Fuzzy search utilities
 * Fuse.js tabanlı akıllı arama fonksiyonları
 */

import Fuse from 'fuse.js';

/**
 * Fuzzy search for comics
 * @param {Array} collection - Comics collection
 * @param {string} query - Search query
 * @returns {Array} - Filtered and sorted results
 */
export const fuzzySearchComics = (collection, query) => {
  if (!query || query.length < 2) return collection;

  const fuseOptions = {
    keys: [
      { name: 'title', weight: 0.5 },
      { name: 'series', weight: 0.3 },
      { name: 'publisher', weight: 0.1 },
      { name: 'notes', weight: 0.1 },
    ],
    threshold: 0.4, // 0 = exact match, 1 = match everything
    ignoreLocation: true,
    minMatchCharLength: 2,
    includeScore: true,
  };

  const fuse = new Fuse(collection, fuseOptions);
  const results = fuse.search(query);

  // Return items (fuse returns {item, score})
  return results.map((result) => result.item);
};

/**
 * Fuzzy search for figures
 */
export const fuzzySearchFigures = (collection, query) => {
  if (!query || query.length < 2) return collection;

  const fuseOptions = {
    keys: [
      { name: 'name', weight: 0.5 },
      { name: 'character', weight: 0.3 },
      { name: 'brand', weight: 0.1 },
      { name: 'notes', weight: 0.1 },
    ],
    threshold: 0.4,
    ignoreLocation: true,
    minMatchCharLength: 2,
    includeScore: true,
  };

  const fuse = new Fuse(collection, fuseOptions);
  const results = fuse.search(query);
  return results.map((result) => result.item);
};

/**
 * Fuzzy search for model cars
 */
export const fuzzySearchModelCars = (collection, query) => {
  if (!query || query.length < 2) return collection;

  const fuseOptions = {
    keys: [
      { name: 'modelName', weight: 0.4 },
      { name: 'brand', weight: 0.3 },
      { name: 'manufacturer', weight: 0.2 },
      { name: 'notes', weight: 0.1 },
    ],
    threshold: 0.4,
    ignoreLocation: true,
    minMatchCharLength: 2,
    includeScore: true,
  };

  const fuse = new Fuse(collection, fuseOptions);
  const results = fuse.search(query);
  return results.map((result) => result.item);
};

/**
 * Generic fuzzy search - auto-detects type
 */
export const fuzzySearch = (collection, query, type = 'comic') => {
  if (!collection || collection.length === 0) return [];

  switch (type) {
    case 'comic':
    case 'comics':
      return fuzzySearchComics(collection, query);
    case 'figure':
    case 'figures':
      return fuzzySearchFigures(collection, query);
    case 'modelcar':
    case 'modelcars':
      return fuzzySearchModelCars(collection, query);
    default:
      return fuzzySearchComics(collection, query);
  }
};

/**
 * Highlight matching text in search results
 * @param {string} text - Original text
 * @param {string} query - Search query
 * @returns {Array} - Array of {text, highlight} objects
 */
export const highlightMatches = (text, query) => {
  if (!query || !text) return [{ text, highlight: false }];

  const regex = new RegExp(`(${query})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part) => ({
    text: part,
    highlight: regex.test(part),
  }));
};

/**
 * Get search suggestions based on collection
 */
export const getSearchSuggestions = (collection, query, type = 'comic') => {
  if (!query || query.length < 1) return [];

  const lowerQuery = query.toLowerCase();
  const suggestions = new Set();

  collection.forEach((item) => {
    // Add matching fields to suggestions
    const fields =
      type === 'comic'
        ? [item.title, item.series, item.publisher]
        : type === 'figure'
          ? [item.name, item.character, item.brand]
          : [item.modelName, item.brand, item.manufacturer];

    fields.forEach((field) => {
      if (field && field.toLowerCase().includes(lowerQuery)) {
        suggestions.add(field);
      }
    });
  });

  return Array.from(suggestions).slice(0, 5);
};
