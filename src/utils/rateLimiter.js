/**
 * Rate Limiting System
 * Groq API, ISBN lookup, Google Drive gibi external services için
 */

import { logger } from './logger';

/**
 * Token Bucket Rate Limiter
 */
export class TokenBucketLimiter {
  constructor(capacity = 100, refillRate = 10, refillInterval = 1000) {
    this.capacity = capacity; // Max tokens
    this.refillRate = refillRate; // Tokens per interval
    this.refillInterval = refillInterval; // ms
    this.tokens = capacity;
    this.lastRefillTime = Date.now();
    this.waitingQueue = [];

    // Auto-refill
    this.refillTimer = setInterval(() => this.refill(), refillInterval);
  }

  /**
   * Refill tokens
   */
  refill() {
    const now = Date.now();
    const timePassed = now - this.lastRefillTime;
    const tokensToAdd = (timePassed / this.refillInterval) * this.refillRate;

    this.tokens = Math.min(this.capacity, this.tokens + tokensToAdd);
    this.lastRefillTime = now;

    // Process waiting queue
    this.processQueue();
  }

  /**
   * Process waiting requests
   */
  processQueue() {
    while (this.waitingQueue.length > 0 && this.tokens >= 1) {
      const request = this.waitingQueue.shift();
      this.tokens--;
      request.resolve();
    }
  }

  /**
   * Acquire token
   */
  async acquire(tokensNeeded = 1) {
    if (this.tokens >= tokensNeeded) {
      this.tokens -= tokensNeeded;
      return true;
    }

    // Wait for tokens
    return new Promise((resolve) => {
      this.waitingQueue.push({ tokensNeeded, resolve });
    });
  }

  /**
   * Try acquire without waiting
   */
  tryAcquire(tokensNeeded = 1) {
    if (this.tokens >= tokensNeeded) {
      this.tokens -= tokensNeeded;
      return true;
    }
    return false;
  }

  /**
   * Get current status
   */
  getStatus() {
    return {
      tokens: Math.floor(this.tokens),
      capacity: this.capacity,
      waiting: this.waitingQueue.length,
      utilization: (((this.capacity - this.tokens) / this.capacity) * 100).toFixed(1) + '%',
    };
  }

  /**
   * Destroy limiter
   */
  destroy() {
    clearInterval(this.refillTimer);
  }
}

/**
 * Sliding Window Rate Limiter
 * Time window'da max request sayısını sınırla
 */
export class SlidingWindowLimiter {
  constructor(maxRequests = 100, windowMs = 60000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.requests = [];
  }

  /**
   * Record request
   */
  recordRequest() {
    const now = Date.now();

    // Remove old requests outside window
    this.requests = this.requests.filter((time) => now - time < this.windowMs);

    this.requests.push(now);
  }

  /**
   * Check if allowed
   */
  isAllowed() {
    const now = Date.now();

    // Remove old requests
    this.requests = this.requests.filter((time) => now - time < this.windowMs);

    return this.requests.length < this.maxRequests;
  }

  /**
   * Try execute
   */
  async execute(fn, options = {}) {
    const maxRetries = options.maxRetries || 3;
    let attempt = 0;

    while (attempt < maxRetries) {
      if (this.isAllowed()) {
        this.recordRequest();
        return fn();
      }

      // Wait before retry
      const retryDelay = options.retryDelay || Math.pow(2, attempt) * 1000;
      await new Promise((resolve) => setTimeout(resolve, retryDelay));

      attempt++;
    }

    throw new Error(`Rate limited - max retries (${maxRetries}) exceeded`);
  }

  /**
   * Get status
   */
  getStatus() {
    const now = Date.now();
    const recentRequests = this.requests.filter((time) => now - time < this.windowMs);

    return {
      requests: recentRequests.length,
      maxRequests: this.maxRequests,
      windowMs: this.windowMs,
      remaining: Math.max(0, this.maxRequests - recentRequests.length),
      utilizationPercent: ((recentRequests.length / this.maxRequests) * 100).toFixed(1) + '%',
    };
  }
}

/**
 * Service-specific rate limiters
 */
export const rateLimiters = {
  // Groq API: 10 requests/minute
  groq: new SlidingWindowLimiter(10, 60000),

  // ISBN Lookup: 100 requests/minute
  isbn: new SlidingWindowLimiter(100, 60000),

  // Google Drive: 1000 requests/day
  googleDrive: new SlidingWindowLimiter(1000, 24 * 60 * 60 * 1000),

  // Generic API: Token bucket with 100 capacity
  api: new TokenBucketLimiter(100, 10, 1000),
};

/**
 * Rate limit decorator
 */
export function rateLimit(serviceName, options = {}) {
  return function (target, propertyKey, descriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args) {
      const limiter =
        rateLimiters[serviceName] ||
        new SlidingWindowLimiter(options.maxRequests || 100, options.windowMs || 60000);

      try {
        await limiter.execute(async () => originalMethod.apply(this, args), {
          maxRetries: options.maxRetries || 3,
        });
      } catch (error) {
        logger.warn(`Rate limited: ${serviceName}`, {
          error: error.message,
          status: limiter.getStatus(),
        });
        throw error;
      }
    };

    return descriptor;
  };
}

/**
 * Rate limit middleware for async functions
 */
export async function withRateLimit(serviceName, fn, options = {}) {
  const limiter =
    rateLimiters[serviceName] ||
    new SlidingWindowLimiter(options.maxRequests || 100, options.windowMs || 60000);

  try {
    return await limiter.execute(fn, {
      maxRetries: options.maxRetries || 3,
      retryDelay: options.retryDelay || 1000,
    });
  } catch (error) {
    logger.error(`Rate limit exceeded: ${serviceName}`, {
      error: error.message,
      status: limiter.getStatus(),
    });
    throw error;
  }
}

/**
 * Batch request with rate limiting
 */
export async function batchWithRateLimit(serviceName, requests, options = {}) {
  const limiter =
    rateLimiters[serviceName] ||
    new SlidingWindowLimiter(options.maxRequests || 100, options.windowMs || 60000);

  const results = [];
  const failed = [];

  for (const request of requests) {
    try {
      const result = await limiter.execute(request, {
        maxRetries: options.maxRetries || 1,
      });
      results.push(result);
    } catch (error) {
      failed.push({ request, error });
    }

    // Optional delay between requests
    if (options.delayBetweenRequests) {
      await new Promise((resolve) => setTimeout(resolve, options.delayBetweenRequests));
    }
  }

  logger.log(`Batch rate limited requests: ${serviceName}`, {
    total: requests.length,
    succeeded: results.length,
    failed: failed.length,
    status: limiter.getStatus(),
  });

  return {
    results,
    failed,
    succeeded: results.length,
    failedCount: failed.length,
  };
}

/**
 * Circuit breaker pattern
 * Service down olunca çok fazla request atma
 */
export class CircuitBreaker {
  constructor(serviceName, options = {}) {
    this.serviceName = serviceName;
    this.failureThreshold = options.failureThreshold || 5;
    this.successThreshold = options.successThreshold || 2;
    this.timeout = options.timeout || 60000;
    this.state = 'CLOSED'; // CLOSED, OPEN, HALF_OPEN
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = null;
  }

  /**
   * Record success
   */
  recordSuccess() {
    this.failureCount = 0;

    if (this.state === 'HALF_OPEN') {
      this.successCount++;

      if (this.successCount >= this.successThreshold) {
        this.state = 'CLOSED';
        this.successCount = 0;

        logger.log(`Circuit breaker CLOSED: ${this.serviceName}`);
      }
    }
  }

  /**
   * Record failure
   */
  recordFailure() {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.failureCount >= this.failureThreshold) {
      this.state = 'OPEN';

      logger.warn(`Circuit breaker OPEN: ${this.serviceName}`, {
        failures: this.failureCount,
      });
    }
  }

  /**
   * Try execute
   */
  async execute(fn) {
    // If circuit is open, check if we can try again
    if (this.state === 'OPEN') {
      const elapsed = Date.now() - this.lastFailureTime;

      if (elapsed >= this.timeout) {
        this.state = 'HALF_OPEN';
        this.successCount = 0;

        logger.log(`Circuit breaker HALF_OPEN: ${this.serviceName}`);
      } else {
        throw new Error(`Circuit breaker OPEN for ${this.serviceName}`);
      }
    }

    try {
      const result = await fn();
      this.recordSuccess();
      return result;
    } catch (error) {
      this.recordFailure();
      throw error;
    }
  }

  /**
   * Get status
   */
  getStatus() {
    return {
      serviceName: this.serviceName,
      state: this.state,
      failures: this.failureCount,
      successes: this.successCount,
      lastFailure: this.lastFailureTime ? new Date(this.lastFailureTime).toISOString() : null,
    };
  }
}

/**
 * Service-specific circuit breakers
 */
export const circuitBreakers = {
  groq: new CircuitBreaker('groq', { failureThreshold: 3 }),
  isbn: new CircuitBreaker('isbn', { failureThreshold: 5 }),
  googleDrive: new CircuitBreaker('googleDrive', { failureThreshold: 3 }),
};

/**
 * Get all rate limit status
 */
export function getAllRateLimitStatus() {
  const status = {};

  Object.entries(rateLimiters).forEach(([name, limiter]) => {
    status[`rateLimit_${name}`] = limiter.getStatus();
  });

  Object.entries(circuitBreakers).forEach(([name, breaker]) => {
    status[`circuitBreaker_${name}`] = breaker.getStatus();
  });

  return status;
}

/**
 * Log rate limit metrics
 */
export function logRateLimitMetrics() {
  const status = getAllRateLimitStatus();

  logger.log('📊 Rate Limit Metrics:', status);

  return status;
}
