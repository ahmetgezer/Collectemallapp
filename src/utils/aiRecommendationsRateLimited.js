/**
 * AI Recommendations with Rate Limiting
 * Groq API calls protected with rate limiter
 */

import {
  getAIComicSuggestions as originalGetAIComicSuggestions,
  getAIFigureSuggestions as originalGetAIFigureSuggestions,
  getAIModelCarSuggestions as originalGetAIModelCarSuggestions,
} from './aiRecommendations';
import { logger } from './logger';
import { circuitBreakers, withRateLimit } from './rateLimiter';

/**
 * Get AI Comic Suggestions with rate limiting
 */
export async function getAIComicSuggestionsRateLimited(comic) {
  try {
    return await circuitBreakers.groq.execute(() =>
      withRateLimit('groq', () => originalGetAIComicSuggestions(comic), {
        maxRetries: 2,
        retryDelay: 2000,
      })
    );
  } catch (error) {
    logger.error('AI comic suggestions failed:', error);
    return [];
  }
}

/**
 * Get AI Figure Suggestions with rate limiting
 */
export async function getAIFigureSuggestionsRateLimited(figure) {
  try {
    return await circuitBreakers.groq.execute(() =>
      withRateLimit('groq', () => originalGetAIFigureSuggestions(figure), {
        maxRetries: 2,
        retryDelay: 2000,
      })
    );
  } catch (error) {
    logger.error('AI figure suggestions failed:', error);
    return [];
  }
}

/**
 * Get AI Model Car Suggestions with rate limiting
 */
export async function getAIModelCarSuggestionsRateLimited(car) {
  try {
    return await circuitBreakers.groq.execute(() =>
      withRateLimit('groq', () => originalGetAIModelCarSuggestions(car), {
        maxRetries: 2,
        retryDelay: 2000,
      })
    );
  } catch (error) {
    logger.error('AI model car suggestions failed:', error);
    return [];
  }
}

/**
 * Batch AI suggestions with rate limiting
 */
export async function getAISuggestionsForMultiple(items, type = 'comics') {
  const limiter =
    type === 'comics'
      ? getAIComicSuggestionsRateLimited
      : type === 'figures'
        ? getAIFigureSuggestionsRateLimited
        : getAIModelCarSuggestionsRateLimited;

  const results = [];
  const failed = [];

  for (const item of items) {
    try {
      const suggestions = await limiter(item);
      results.push({
        itemId: item.id || item.isbn,
        suggestions,
      });

      // Delay between requests to avoid overwhelming
      await new Promise((resolve) => setTimeout(resolve, 1000));
    } catch (error) {
      logger.warn(`Failed to get AI suggestions for item:`, {
        itemId: item.id || item.isbn,
        error: error.message,
      });
      failed.push(item);
    }
  }

  logger.log('📊 Batch AI suggestions completed:', {
    total: items.length,
    succeeded: results.length,
    failed: failed.length,
  });

  return { results, failed };
}
