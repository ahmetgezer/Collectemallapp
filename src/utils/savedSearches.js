import i18n from '../i18n';
const t = (...args) => (typeof i18n?.t === 'function' ? i18n.t(...args) : String(args[0]));

/**
 * Saved Searches Utility
 * Manages saved filter combinations for quick re-use
 */

/**
 * Create a saved search from current filters
 */
export const createSavedSearch = (name, filters, collectionType = 'comics') => {
  return {
    id: Date.now().toString(),
    name,
    collectionType,
    filters: {
      query: filters.query || '',
      favOnly: filters.favOnly || false,
      yearMin: filters.yearMin || '',
      yearMax: filters.yearMax || '',

      // Comics
      publisherFilter: filters.publisherFilter || '',
      authorFilter: filters.authorFilter || '',
      artistFilter: filters.artistFilter || '',
      categoryFilter: filters.categoryFilter || '',
      formatFilter: filters.formatFilter || '',
      conditionFilter: filters.conditionFilter || '',
      readFilter: filters.readFilter || null,

      // Figures
      figBrandFilter: filters.figBrandFilter || '',
      figLineFilter: filters.figLineFilter || '',
      figSeriesFilter: filters.figSeriesFilter || '',
      figCharacterFilter: filters.figCharacterFilter || '',
      figScaleFilter: filters.figScaleFilter || '',
      figMaterialFilter: filters.figMaterialFilter || '',
      figCategoryFilter: filters.figCategoryFilter || '',
      figConditionFilter: filters.figConditionFilter || '',

      // Model Cars
      mcBrandFilter: filters.mcBrandFilter || '',
      mcLineFilter: filters.mcLineFilter || '',
      mcSeriesFilter: filters.mcSeriesFilter || '',
      mcScaleFilter: filters.mcScaleFilter || '',
      mcColorFilter: filters.mcColorFilter || '',
      mcConditionFilter: filters.mcConditionFilter || '',

      sortKey: filters.sortKey || 'date_desc',
    },
    createdAt: new Date().toISOString(),
  };
};

/**
 * Validate search name
 */
export const validateSearchName = (name) => {
  if (!name || typeof name !== 'string') return false;
  const trimmed = name.trim();
  return trimmed.length > 0 && trimmed.length <= 50;
};

/**
 * Get author/artist occurrence count
 */
export const getAuthorStats = (collection) => {
  const stats = {};
  collection.forEach((item) => {
    const author = item.author || item.artist || t('common.unknown');
    stats[author] = (stats[author] || 0) + 1;
  });
  return Object.entries(stats)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
};

/**
 * Get publisher/brand occurrence count
 */
export const getPublisherStats = (collection) => {
  const stats = {};
  collection.forEach((item) => {
    const publisher = item.publisher || item.brand || t('common.unknown');
    stats[publisher] = (stats[publisher] || 0) + 1;
  });
  return Object.entries(stats)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
};

/**
 * Find items by author/artist (cross-collection search)
 */
export const findByAuthor = (author, collection) => {
  if (!author) return [];
  const normalizedAuthor = author.toLowerCase().trim();
  return collection.filter((item) => {
    const itemAuthor = (item.author || item.artist || '').toLowerCase();
    return itemAuthor.includes(normalizedAuthor);
  });
};

/**
 * Get related items (same author/brand)
 */
export const getRelatedItems = (item, collection) => {
  if (!item) return [];

  const relatedByAuthor = item.author
    ? findByAuthor(item.author, collection).filter((i) => i.id !== item.id)
    : [];

  return relatedByAuthor.slice(0, 5);
};

/**
 * Check if search filters are empty
 */
export const isEmptySearch = (filters) => {
  return (
    !filters.query &&
    !filters.favOnly &&
    !filters.yearMin &&
    !filters.yearMax &&
    !filters.publisherFilter &&
    !filters.authorFilter &&
    !filters.artistFilter &&
    !filters.categoryFilter &&
    !filters.formatFilter &&
    !filters.conditionFilter &&
    !filters.readFilter &&
    !filters.figBrandFilter &&
    !filters.figLineFilter &&
    !filters.figSeriesFilter &&
    !filters.figCharacterFilter &&
    !filters.figScaleFilter &&
    !filters.figMaterialFilter &&
    !filters.figCategoryFilter &&
    !filters.figConditionFilter &&
    !filters.mcBrandFilter &&
    !filters.mcLineFilter &&
    !filters.mcSeriesFilter &&
    !filters.mcScaleFilter &&
    !filters.mcColorFilter &&
    !filters.mcConditionFilter
  );
};

/**
 * Get human-readable filter summary
 */
export const getFilterSummary = (filters) => {
  const parts = [];

  if (filters.query) parts.push(`"${filters.query}"`);
  if (filters.favOnly) parts.push('Favorites');
  if (filters.yearMin || filters.yearMax) {
    const range = `${filters.yearMin || '?'}-${filters.yearMax || '?'}`;
    parts.push(`Year: ${range}`);
  }
  if (filters.authorFilter) parts.push(`Author: ${filters.authorFilter}`);
  if (filters.publisherFilter) parts.push(`Publisher: ${filters.publisherFilter}`);
  if (filters.readFilter) parts.push(`Read: ${filters.readFilter}`);

  return parts.length > 0 ? parts.join(' • ') : 'No filters';
};

/**
 * Apply saved search filters
 */
export const applySavedSearch = (search, setters) => {
  const { filters } = search;

  if (setters.setQuery) setters.setQuery(filters.query || '');
  if (setters.setFavOnly) setters.setFavOnly(filters.favOnly || false);
  if (setters.setYearMin) setters.setYearMin(filters.yearMin || '');
  if (setters.setYearMax) setters.setYearMax(filters.yearMax || '');

  // Type-specific filters
  if (setters.setAuthorFilter) setters.setAuthorFilter(filters.authorFilter || '');
  if (setters.setPublisherFilter) setters.setPublisherFilter(filters.publisherFilter || '');
  if (setters.setSortKey) setters.setSortKey(filters.sortKey || 'date_desc');
};
