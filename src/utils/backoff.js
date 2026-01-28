// Exponential backoff & health tracking for fetch operations (invisible optimization)

/**
 * Exponential backoff state tracker
 * @param {string} key - Unique identifier for the operation (e.g., 'fx', 'comicNews')
 * @param {Object} options
 * @param {number} options.baseDelayMs - Initial delay (default: 1000)
 * @param {number} options.maxDelayMs - Maximum delay (default: 60000)
 * @param {number} options.maxAttempts - Max retry attempts before backoff reset (default: 5)
 */
export class BackoffTracker {
  constructor(key, { baseDelayMs = 1000, maxDelayMs = 60000, maxAttempts = 5 } = {}) {
    this.key = key;
    this.baseDelayMs = baseDelayMs;
    this.maxDelayMs = maxDelayMs;
    this.maxAttempts = maxAttempts;

    this.attempts = 0;
    this.lastAttempt = 0;
    this.lastSuccess = 0;
    this.provider = null;
    this.consecutiveFailures = 0;
  }

  /**
   * Check if we should proceed with a new attempt (respects backoff delay)
   */
  canAttempt() {
    const now = Date.now();
    const delay = this.getBackoffDelay();
    return now - this.lastAttempt >= delay;
  }

  /**
   * Calculate current backoff delay in ms
   */
  getBackoffDelay() {
    if (this.consecutiveFailures === 0) return 0;
    const exp = Math.min(this.consecutiveFailures - 1, this.maxAttempts);
    const delay = this.baseDelayMs * Math.pow(2, exp);
    return Math.min(delay, this.maxDelayMs);
  }

  /**
   * Record a successful fetch
   */
  recordSuccess(provider = null) {
    this.lastSuccess = Date.now();
    this.lastAttempt = Date.now();
    this.provider = provider;
    this.consecutiveFailures = 0;
    this.attempts = 0;
  }

  /**
   * Record a failed fetch
   */
  recordFailure() {
    this.lastAttempt = Date.now();
    this.attempts++;
    this.consecutiveFailures++;
  }

  /**
   * Get health status
   */
  getHealth() {
    const now = Date.now();
    const sinceSuccess = this.lastSuccess ? now - this.lastSuccess : null;
    const backoffDelay = this.getBackoffDelay();
    return {
      key: this.key,
      healthy: this.consecutiveFailures === 0,
      lastSuccess: this.lastSuccess,
      lastAttempt: this.lastAttempt,
      sinceSuccess,
      provider: this.provider,
      consecutiveFailures: this.consecutiveFailures,
      backoffDelay,
      canAttempt: this.canAttempt(),
    };
  }

  /**
   * Reset tracker (useful after a long period of success)
   */
  reset() {
    this.attempts = 0;
    this.consecutiveFailures = 0;
  }
}

// Singleton instances for common operations (invisible; no UI dependency)
const trackers = new Map();

/**
 * Get or create a backoff tracker
 */
export function getBackoffTracker(key, options) {
  if (!trackers.has(key)) {
    trackers.set(key, new BackoffTracker(key, options));
  }
  return trackers.get(key);
}

/**
 * Get health summary for all trackers
 */
export function getBackoffHealthSummary() {
  const summary = {};
  for (const [key, tracker] of trackers.entries()) {
    summary[key] = tracker.getHealth();
  }
  return summary;
}
