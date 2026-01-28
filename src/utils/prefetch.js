// Prefetch & incremental hydration utilities (invisible optimization)
import { useComicsStore } from '../store/slices/comicsSlice';
import { useFiguresStore } from '../store/slices/figuresSlice';
import { useModelCarsStore } from '../store/slices/modelCarsSlice';

/**
 * Check if device conditions are suitable for prefetching
 * @returns {Promise<boolean>} - True if battery and network are good
 */
export async function shouldPrefetch() {
  try {
    // Battery check (native only, web always returns true)
    if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
      const battery = await navigator.getBattery();
      // Only prefetch if battery > 20% or charging
      if (battery.level < 0.2 && !battery.charging) {
        console.log('⚡ Prefetch skipped: low battery');
        return false;
      }
    }

    // Network check (web API)
    if (typeof navigator !== 'undefined' && 'connection' in navigator) {
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (conn) {
        // Skip prefetch on slow or metered connections
        if (conn.saveData || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g') {
          console.log('📡 Prefetch skipped: slow/metered network');
          return false;
        }
      }
    }

    return true;
  } catch {
    // If APIs not available, assume it's safe to prefetch
    return true;
  }
}

/**
 * Prefetch metadata for non-active collections during idle time
 * @param {string} activeType - Currently active collection type
 */
export async function prefetchInactiveCollections(activeType) {
  // Check if conditions are suitable for prefetching
  const canPrefetch = await shouldPrefetch();
  if (!canPrefetch) return;

  // Use requestIdleCallback if available, otherwise setTimeout
  const scheduleIdle = (callback) => {
    if (typeof requestIdleCallback !== 'undefined') {
      requestIdleCallback(callback, { timeout: 2000 });
    } else {
      setTimeout(callback, 100);
    }
  };

  scheduleIdle(async () => {
    const isDev = process.env.NODE_ENV !== 'production';

    // Only prefetch counts/metadata, not full hydration
    if (activeType !== 'comics') {
      const comicsState = useComicsStore.getState();
      if (!comicsState.hydrated) {
        // Light prefetch: just check if data exists
        const count = comicsState.collection.length;
        if (isDev) console.log('📚 Prefetch comics meta:', count, 'items');
      }
    }

    if (activeType !== 'figures') {
      const figuresState = useFiguresStore.getState();
      if (!figuresState.hydrated) {
        const count = figuresState.figures.length;
        if (isDev) console.log('🦸 Prefetch figures meta:', count, 'items');
      }
    }

    if (activeType !== 'modelcars') {
      const carsState = useModelCarsStore.getState();
      if (!carsState.hydrated) {
        const count = carsState.modelCars.length;
        if (isDev) console.log('🏎️ Prefetch model cars meta:', count, 'items');
      }
    }
  });
}

/**
 * Incremental hydration: load data in chunks during idle time
 * @param {Array} items - Items to process
 * @param {Function} processFn - Function to process each chunk
 * @param {number} chunkSize - Items per chunk
 */
export function incrementalHydrate(items, processFn, chunkSize = 50) {
  if (!Array.isArray(items) || items.length === 0) return;

  let index = 0;

  const processChunk = () => {
    const chunk = items.slice(index, index + chunkSize);
    if (chunk.length === 0) return;

    processFn(chunk);
    index += chunkSize;

    if (index < items.length) {
      // Schedule next chunk during idle time
      if (typeof requestIdleCallback !== 'undefined') {
        requestIdleCallback(processChunk, { timeout: 1000 });
      } else {
        setTimeout(processChunk, 50);
      }
    }
  };

  // Start processing
  if (typeof requestIdleCallback !== 'undefined') {
    requestIdleCallback(processChunk, { timeout: 1000 });
  } else {
    setTimeout(processChunk, 0);
  }
}

/**
 * Preload images for upcoming items (invisible perf boost)
 * @param {Array} items - Items with image URLs
 * @param {number} maxPreload - Maximum images to preload
 */
export function preloadImages(items, maxPreload = 10) {
  if (!Array.isArray(items)) return;

  const urls = items
    .slice(0, maxPreload)
    .map((it) => it.image || it.cover)
    .filter(Boolean);

  urls.forEach((url) => {
    if (typeof Image !== 'undefined') {
      const img = new Image();
      img.src = url;
    }
  });
}
