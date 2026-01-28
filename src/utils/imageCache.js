// src/utils/imageCache.js - Image caching utilities

import { Platform } from 'react-native';

/**
 * 🖼️ Image Cache Manager
 * Manages image caching and optimization
 */

class ImageCacheManager {
  constructor() {
    this.cache = new Map();
    this.maxCacheSize = 50; // Maximum number of cached images
    this.preloadQueue = [];
  }

  /**
   * Get optimized image URI with caching parameters
   */
  getOptimizedUri(uri, width = 300, quality = 80) {
    if (!uri) return null;

    // Skip optimization for local images
    if (uri.startsWith('file://') || uri.startsWith('data:')) {
      return uri;
    }

    // Add cache busting and size parameters for external images
    const separator = uri.includes('?') ? '&' : '?';
    return `${uri}${separator}w=${width}&q=${quality}`;
  }

  /**
   * Preload images for better UX
   */
  async preloadImages(uris) {
    if (Platform.OS === 'web') {
      // Web: Use Image constructor
      return Promise.all(
        uris.filter(Boolean).map(
          (uri) =>
            new Promise((resolve) => {
              const img = new Image();
              img.onload = resolve;
              img.onerror = resolve; // Don't fail on error
              img.src = uri;
            })
        )
      );
    } else {
      // React Native: Use Image.prefetch
      try {
        const { Image } = require('react-native');
        return Promise.all(uris.filter(Boolean).map((uri) => Image.prefetch(uri).catch(() => {})));
      } catch {
        return Promise.resolve();
      }
    }
  }

  /**
   * Add to preload queue
   */
  queuePreload(uris) {
    this.preloadQueue = [...this.preloadQueue, ...uris];
    this.processQueue();
  }

  /**
   * Process preload queue in batches
   */
  async processQueue() {
    if (this.processing) return;
    this.processing = true;

    while (this.preloadQueue.length > 0) {
      const batch = this.preloadQueue.splice(0, 5); // Process 5 at a time
      await this.preloadImages(batch);
      await new Promise((resolve) => setTimeout(resolve, 100)); // Small delay between batches
    }

    this.processing = false;
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache.clear();
    this.preloadQueue = [];
  }

  /**
   * Get cache size
   */
  getCacheSize() {
    return this.cache.size;
  }
}

// Singleton instance
export const imageCache = new ImageCacheManager();

/**
 * Hook for optimized image loading
 */
export function useOptimizedImage(uri, width = 300, quality = 80) {
  return imageCache.getOptimizedUri(uri, width, quality);
}
