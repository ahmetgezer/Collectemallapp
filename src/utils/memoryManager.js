// src/utils/memoryManager.js - Memory management utilities

/**
 * 🧠 Memory Manager
 * Helps manage memory usage and prevent leaks
 */

class MemoryManager {
  constructor() {
    this.subscriptions = new Map();
    this.timers = new Set();
    this.intervals = new Set();
  }

  /**
   * Register a subscription/listener to be cleaned up later
   */
  register(key, cleanup) {
    if (this.subscriptions.has(key)) {
      this.unregister(key);
    }
    this.subscriptions.set(key, cleanup);
  }

  /**
   * Unregister and cleanup a subscription
   */
  unregister(key) {
    const cleanup = this.subscriptions.get(key);
    if (cleanup && typeof cleanup === 'function') {
      try {
        cleanup();
      } catch (error) {
        console.warn('Cleanup error:', error);
      }
    }
    this.subscriptions.delete(key);
  }

  /**
   * Register a setTimeout
   */
  setTimeout(callback, delay) {
    const timer = setTimeout(() => {
      callback();
      this.timers.delete(timer);
    }, delay);
    this.timers.add(timer);
    return timer;
  }

  /**
   * Register a setInterval
   */
  setInterval(callback, delay) {
    const interval = setInterval(callback, delay);
    this.intervals.add(interval);
    return interval;
  }

  /**
   * Clear a timer
   */
  clearTimer(timer) {
    clearTimeout(timer);
    this.timers.delete(timer);
  }

  /**
   * Clear an interval
   */
  clearInterval(interval) {
    clearInterval(interval);
    this.intervals.delete(interval);
  }

  /**
   * Clear all timers and intervals
   */
  clearAll() {
    // Clear all timers
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();

    // Clear all intervals
    this.intervals.forEach((interval) => clearInterval(interval));
    this.intervals.clear();

    // Clear all subscriptions
    this.subscriptions.forEach((cleanup) => {
      try {
        if (typeof cleanup === 'function') cleanup();
      } catch {}
    });
    this.subscriptions.clear();
  }

  /**
   * Get memory stats
   */
  getStats() {
    return {
      subscriptions: this.subscriptions.size,
      timers: this.timers.size,
      intervals: this.intervals.size,
    };
  }
}

// Singleton instance
export const memoryManager = new MemoryManager();

/**
 * 🧹 useCleanup Hook - Auto cleanup on unmount
 */
export function useCleanup(key) {
  const React = require('react');

  React.useEffect(() => {
    return () => {
      memoryManager.unregister(key);
    };
  }, [key]);

  return {
    register: (cleanup) => memoryManager.register(key, cleanup),
    unregister: () => memoryManager.unregister(key),
  };
}

/**
 * 🗑️ Garbage Collection Helper
 * Suggests when to run expensive operations
 */
export function shouldRunExpensiveOperation() {
  // Only run expensive operations when app is not busy
  const { InteractionManager } = require('react-native');
  return new Promise((resolve) => {
    InteractionManager.runAfterInteractions(() => {
      resolve(true);
    });
  });
}

/**
 * 📦 Chunk large operations
 */
export async function* chunkOperation(items, chunkSize = 100) {
  for (let i = 0; i < items.length; i += chunkSize) {
    yield items.slice(i, i + chunkSize);
    await new Promise((resolve) => setTimeout(resolve, 0)); // Yield to event loop
  }
}
