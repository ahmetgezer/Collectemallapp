// Lightweight FlatList performance props hook (no data slicing, no UI change)
// Optimized with adaptive batching and scroll throttling
import { useMemo } from 'react';

export function useListPerfProps(itemCount = 50, mode = 'list') {
  return useMemo(() => {
    // Adaptive configuration based on list size
    let config = {
      windowSize: 7,
      initialNumToRender: 12,
      maxToRenderPerBatch: 12,
      updateCellsBatchingPeriod: 30,
      removeClippedSubviews: true,
      scrollEventThrottle: 16, // Throttle scroll events for better performance
    };

    // Optimize for larger collections
    if (itemCount > 200) {
      config.windowSize = 4;
      config.initialNumToRender = 6;
      config.maxToRenderPerBatch = 6;
      config.updateCellsBatchingPeriod = 70;
    } else if (itemCount > 100) {
      config.windowSize = 5;
      config.initialNumToRender = 8;
      config.maxToRenderPerBatch = 8;
      config.updateCellsBatchingPeriod = 50;
    } else if (itemCount > 50) {
      config.windowSize = 6;
      config.initialNumToRender = 10;
      config.maxToRenderPerBatch = 10;
      config.updateCellsBatchingPeriod = 40;
    }

    // Grid mode needs smaller batches (items are larger)
    if (mode === 'grid') {
      config.initialNumToRender = Math.max(4, Math.ceil(config.initialNumToRender / 2));
      config.maxToRenderPerBatch = Math.max(6, Math.ceil(config.maxToRenderPerBatch / 2));
      config.windowSize = Math.max(3, config.windowSize - 1);
    } else if (mode === 'covers') {
      config.initialNumToRender = Math.max(3, Math.ceil(config.initialNumToRender / 3));
      config.maxToRenderPerBatch = Math.max(6, Math.ceil(config.maxToRenderPerBatch / 3));
      config.windowSize = Math.max(3, config.windowSize - 2);
    }

    return config;
  }, [itemCount, mode]);
}

export default useListPerfProps;
