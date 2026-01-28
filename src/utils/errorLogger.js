// Error logging with classification (invisible dev diagnostics)

class ErrorLogger {
  constructor() {
    this.logs = [];
    this.maxLogs = 100;
    this.errorCounts = {}; // Track error frequency for sampling
  }

  /**
   * Log an error with classification and sampling
   * @param {string} category - 'fx', 'feed', 'parse', 'hydration', 'network', 'other'
   * @param {string} message - Error message
   * @param {Object} meta - Additional metadata (provider, latency, etc.)
   * @param {number} sampleRate - Log 1 in N errors (default: 1 = log all)
   */
  log(category, message, meta = {}, sampleRate = 1) {
    const errorKey = `${category}:${message}`;

    // Initialize counter
    if (!this.errorCounts[errorKey]) {
      this.errorCounts[errorKey] = 0;
    }

    this.errorCounts[errorKey]++;

    // Sampling: only log if count is multiple of sampleRate
    if (sampleRate > 1 && this.errorCounts[errorKey] % sampleRate !== 0) {
      return; // Skip this log
    }

    const entry = {
      timestamp: Date.now(),
      category,
      message,
      meta: {
        ...meta,
        errorCount: this.errorCounts[errorKey], // Include total count
      },
    };

    this.logs.push(entry);

    // Keep only recent logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Console log in dev mode
    const isDev = process.env.NODE_ENV !== 'production';
    if (isDev) {
      const emoji = this.getCategoryEmoji(category);
      const countInfo = sampleRate > 1 ? ` (${this.errorCounts[errorKey]} total)` : '';
      console.log(`${emoji} [${category}]${countInfo}`, message, entry.meta);
    }
  }

  getCategoryEmoji(category) {
    const map = {
      fx: '💱',
      feed: '📰',
      parse: '🔧',
      hydration: '💧',
      network: '🌐',
      image: '🖼️',
      storage: '💾',
      other: '⚠️',
    };
    return map[category] || '📝';
  }

  /**
   * Get logs filtered by category
   */
  getByCategory(category) {
    return this.logs.filter((log) => log.category === category);
  }

  /**
   * Get recent logs (last N)
   */
  getRecent(count = 20) {
    return this.logs.slice(-count);
  }

  /**
   * Get summary of errors by category
   */
  getSummary() {
    const summary = {};
    for (const log of this.logs) {
      if (!summary[log.category]) {
        summary[log.category] = { count: 0, lastError: null };
      }
      summary[log.category].count++;
      summary[log.category].lastError = log.message;
      summary[log.category].lastTimestamp = log.timestamp;
    }
    return summary;
  }

  /**
   * Clear all logs
   */
  clear() {
    this.logs = [];
  }

  /**
   * Get compact summary for dev panel
   */
  getCompactSummary() {
    const summary = this.getSummary();
    const lines = [];
    for (const [cat, info] of Object.entries(summary)) {
      const emoji = this.getCategoryEmoji(cat);
      const ago = Date.now() - info.lastTimestamp;
      const timeStr =
        ago < 60000 ? `${Math.floor(ago / 1000)}s ago` : `${Math.floor(ago / 60000)}m ago`;
      lines.push(`${emoji} ${cat}: ${info.count} (${timeStr})`);
    }
    return lines.join('\n');
  }
}

// Singleton instance
const errorLogger = new ErrorLogger();

// Expose to global for dev debugging
const isDev = process.env.NODE_ENV !== 'production';
if (typeof window !== 'undefined' && isDev) {
  window.__ERROR_LOGGER = errorLogger;
}

export default errorLogger;

/**
 * Helper wrappers for common error scenarios
 */
export const logFXError = (message, meta = {}) => {
  errorLogger.log('fx', message, meta);
};

export const logFeedError = (message, meta = {}) => {
  // Sampling: log 1 in 10 feed errors to reduce noise
  errorLogger.log('feed', message, { provider: meta.provider, latency: meta.latency, ...meta }, 10);
};

export const logParseError = (message, meta = {}) => {
  errorLogger.log('parse', message, meta);
};

export const logHydrationError = (message, meta = {}) => {
  errorLogger.log('hydration', message, meta);
};

export const logNetworkError = (message, meta = {}) => {
  // Sampling: log 1 in 10 network errors
  errorLogger.log(
    'network',
    message,
    { provider: meta.provider, latency: meta.latency, ...meta },
    10
  );
};

export const logImageError = (message, meta = {}) => {
  errorLogger.log('image', message, meta);
};

export const logStorageError = (message, meta = {}) => {
  errorLogger.log('storage', message, meta);
};
