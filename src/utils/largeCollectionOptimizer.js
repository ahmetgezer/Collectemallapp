/**
 * Large Collection Optimization
 * Indexed search, pagination, ve memory optimization
 */

import React from 'react';

let logger;
try {
  logger = require('./logger').default || require('./logger');
  if (!logger.log) logger.log = logger.info;
} catch (e) {
  // Test ortamı için dummy logger
  logger = { log: () => {}, info: () => {}, warn: () => {}, error: () => {} };
}

/**
 * Indexed search engine
 * Full-text search with ranking ve caching
 */
export class IndexedSearchEngine {
  constructor(collectionType) {
    this.collectionType = collectionType;
    this.index = new Map(); // fieldId -> Set of item indices
    this.fullTextIndex = new Map(); // Search term -> Set of item indices
    this.data = [];
    this.indexed = false;
  }

  /**
   * Build indexes from data
   */
  buildIndex(data) {
    this.data = data;
    this.index.clear();
    this.fullTextIndex.clear();

    logger.log('🔍 Building search index:', {
      collectionType: this.collectionType,
      itemCount: data.length,
    });

    data.forEach((item, index) => {
      // Index each field
      Object.keys(item).forEach((field) => {
        const value = item[field];

        if (value && typeof value === 'string') {
          // Index field value
          const key = `${field}:${value.toLowerCase()}`;
          if (!this.index.has(key)) {
            this.index.set(key, new Set());
          }
          this.index.get(key).add(index);

          // Full-text index: tokenize value
          this.tokenize(value).forEach((token) => {
            if (!this.fullTextIndex.has(token)) {
              this.fullTextIndex.set(token, new Set());
            }
            this.fullTextIndex.get(token).add(index);
          });
        }
      });
    });

    this.indexed = true;

    logger.log('✅ Search index built:', {
      fieldIndexes: this.index.size,
      fullTextTokens: this.fullTextIndex.size,
    });
  }

  /**
   * Tokenize text for full-text search
   */
  tokenize(text) {
    return text
      .toLowerCase()
      .split(/[\s_.-]+/)
      .filter((token) => token.length > 0);
  }

  /**
   * Search items
   */
  search(query, options = {}) {
    if (!this.indexed) {
      throw new Error('Index not built');
    }

    const startTime = Date.now();
    const limit = options.limit || 100;
    const fuzzy = options.fuzzy !== false;

    // Boş query: tüm koleksiyonu döndür
    if (!query || String(query).trim().length === 0) {
      return this.data.slice(0, limit);
    }

    // Tokenize query
    const tokens = this.tokenize(query);
    const matchingIndices = new Set();

    // Find items matching all tokens
    tokens.forEach((token, tokenIndex) => {
      const indices = new Set();

      // Exact match
      for (const [key, itemIndices] of this.fullTextIndex) {
        if (key.includes(token)) {
          itemIndices.forEach((idx) => indices.add(idx));
        }
      }

      // Fuzzy match (daha toleranslı: mesafe <= 4)
      if (fuzzy && indices.size === 0) {
        for (const [key, itemIndices] of this.fullTextIndex) {
          if (this.levenshteinDistance(token, key) <= 4) {
            itemIndices.forEach((idx) => indices.add(idx));
          }
        }
      }

      if (tokenIndex === 0) {
        indices.forEach((idx) => matchingIndices.add(idx));
      } else {
        // Intersect with previous results
        const toRemove = [];
        matchingIndices.forEach((idx) => {
          if (!indices.has(idx)) {
            toRemove.push(idx);
          }
        });
        toRemove.forEach((idx) => matchingIndices.delete(idx));
      }
    });

    // Score results by relevance
    const results = Array.from(matchingIndices)
      .map((idx) => ({
        item: this.data[idx],
        score: this.calculateRelevance(this.data[idx], tokens),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(({ item }) => item);

    const duration = Date.now() - startTime;

    logger.log('🔍 Search completed:', {
      query,
      resultCount: results.length,
      duration: `${duration}ms`,
    });

    return results;
  }

  /**
   * Calculate relevance score
   */
  calculateRelevance(item, tokens) {
    let score = 0;

    tokens.forEach((token) => {
      Object.values(item).forEach((value) => {
        if (typeof value === 'string') {
          const lower = value.toLowerCase();
          if (lower.includes(token)) {
            score += 10;
            if (lower.startsWith(token)) {
              score += 5;
            }
          }
        }
      });
    });

    return score;
  }

  /**
   * Levenshtein distance for fuzzy matching
   */
  levenshteinDistance(a, b) {
    const matrix = [];

    for (let i = 0; i <= b.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= a.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[b.length][a.length];
  }

  /**
   * Get autocomplete suggestions
   */
  autocomplete(prefix, limit = 10) {
    const suggestions = new Set();

    for (const token of this.fullTextIndex.keys()) {
      if (token.startsWith(prefix.toLowerCase())) {
        suggestions.add(token);
        if (suggestions.size >= limit) break;
      }
    }

    return Array.from(suggestions).sort();
  }
}

/**
 * Pagination helper
 */
export class PaginationHelper {
  constructor(data, pageSize = 50) {
    this.data = data;
    this.pageSize = pageSize;
    this.totalPages = Math.ceil(data.length / pageSize);
    this.currentPage = 1;
  }

  /**
   * Get page
   */
  getPage(pageNumber) {
    if (pageNumber < 1 || pageNumber > this.totalPages) {
      throw new Error(`Invalid page number: ${pageNumber}`);
    }

    const start = (pageNumber - 1) * this.pageSize;
    const end = start + this.pageSize;

    return {
      page: pageNumber,
      pageSize: this.pageSize,
      totalPages: this.totalPages,
      total: this.data.length,
      data: this.data.slice(start, end),
    };
  }

  /**
   * Get current page
   */
  getCurrentPage() {
    return this.getPage(this.currentPage);
  }

  /**
   * Next page
   */
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
    return this.getCurrentPage();
  }

  /**
   * Previous page
   */
  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
    return this.getCurrentPage();
  }

  /**
   * Go to page
   */
  goToPage(pageNumber) {
    this.currentPage = Math.max(1, Math.min(pageNumber, this.totalPages));
    return this.getCurrentPage();
  }

  /**
   * Update data
   */
  updateData(newData) {
    this.data = newData;
    this.totalPages = Math.ceil(newData.length / this.pageSize);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
  }
}

/**
 * Memory-efficient collection iterator
 * Chunk processing için
 */
export class CollectionIterator {
  constructor(data, chunkSize = 100) {
    this.data = data;
    this.chunkSize = chunkSize;
    this.index = 0;
  }

  /**
   * Get next chunk
   */
  nextChunk() {
    if (this.index >= this.data.length) {
      return null;
    }

    const chunk = this.data.slice(this.index, this.index + this.chunkSize);
    this.index += this.chunkSize;

    return chunk;
  }

  /**
   * Reset iterator
   */
  reset() {
    this.index = 0;
  }

  /**
   * Process all chunks with callback
   */
  async processChunks(callback) {
    this.reset();
    let chunk;

    while ((chunk = this.nextChunk()) !== null) {
      await callback(chunk);
    }
  }

  /**
   * Map over all chunks
   */
  async mapChunks(mapper) {
    const results = [];
    await this.processChunks(async (chunk) => {
      const mapped = await Promise.all(chunk.map(mapper));
      results.push(...mapped);
    });
    return results;
  }
}

/**
 * Memory profiler for collections
 */
export class MemoryProfiler {
  /**
   * Calculate item size
   */
  static getItemSize(item) {
    return JSON.stringify(item).length; // bytes
  }

  /**
   * Calculate total collection size
   */
  static getCollectionSize(data) {
    return data.reduce((total, item) => total + this.getItemSize(item), 0);
  }

  /**
   * Get memory statistics
   */
  static getMemoryStats(data) {
    const totalSize = this.getCollectionSize(data);
    const itemCount = data.length;
    const avgSize = itemCount > 0 ? totalSize / itemCount : 0;

    return {
      totalSize,
      totalSizeKB: (totalSize / 1024).toFixed(2),
      totalSizeMB: (totalSize / 1024 / 1024).toFixed(2),
      itemCount,
      averageItemSize: avgSize.toFixed(0),
      estimatedRAM: {
        minimal: `${(totalSize / 1024 / 1024).toFixed(2)} MB`,
        comfortable: `${((totalSize * 2) / 1024 / 1024).toFixed(2)} MB`,
        safe: `${((totalSize * 5) / 1024 / 1024).toFixed(2)} MB`,
      },
    };
  }

  /**
   * Find large items
   */
  static findLargeItems(data, threshold = 50000) {
    return data
      .map((item, index) => ({
        index,
        item,
        size: this.getItemSize(item),
      }))
      .filter(({ size }) => size > threshold)
      .sort((a, b) => b.size - a.size);
  }

  /**
   * Find duplicate items
   */
  static findDuplicates(data) {
    const hashes = new Map();
    const duplicates = [];

    data.forEach((item, index) => {
      const hash = JSON.stringify(item);

      if (hashes.has(hash)) {
        duplicates.push({
          original: hashes.get(hash),
          duplicate: index,
        });
      } else {
        hashes.set(hash, index);
      }
    });

    return duplicates;
  }
}

/**
 * Use cached search
 */
export const useCachedSearch = (collectionType) => {
  const [searchEngine, setSearchEngine] = React.useState(null);
  const buildCache = React.useCallback(
    async (data) => {
      const engine = new IndexedSearchEngine(collectionType);
      engine.buildIndex(data);
      setSearchEngine(engine);
    },
    [collectionType]
  );

  const search = React.useCallback(
    (query, options) => {
      if (!searchEngine) {
        logger.warn('Search engine not initialized');
        return [];
      }
      return searchEngine.search(query, options);
    },
    [searchEngine]
  );

  const autocomplete = React.useCallback(
    (prefix, limit) => {
      if (!searchEngine) return [];
      return searchEngine.autocomplete(prefix, limit);
    },
    [searchEngine]
  );

  return {
    buildCache,
    search,
    autocomplete,
    ready: !!searchEngine,
  };
};
