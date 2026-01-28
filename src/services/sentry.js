// src/services/sentry.js - Sentry error tracking service

/**
 * 🐛 Sentry Error Tracking
 *
 * Bu servis production ortamında hata takibi için kullanılır.
 * Development'ta console.log ile çalışır.
 */

import { Env } from '../config/env';
import logger from '../utils/logger';

let sentryEnabled = false;
let Sentry = null;
const isDevBuild =
  typeof __DEV__ !== 'undefined'
    ? !!__DEV__
    : (process?.env?.NODE_ENV ?? 'development') !== 'production';
const runtimeEnvironment = Env.ENVIRONMENT || (isDevBuild ? 'development' : 'production');

/**
 * Initialize Sentry (only in production)
 */
export function initSentry(dsn = null) {
  // Don't initialize in development
  if (isDevBuild) {
    logger.info('📊 Sentry: Development mode - using console only');
    return;
  }

  // Check if DSN is provided
  const DSN = dsn || Env.SENTRY_DSN;
  if (!DSN) {
    logger.warn('⚠️ Sentry DSN not configured - error tracking disabled');
    return;
  }

  try {
    // Dynamically import Sentry (optional dependency)
    const mod = require('@sentry/react-native');
    Sentry = mod?.default || mod;

    if (!Sentry || typeof Sentry.init !== 'function') {
      throw new Error('Sentry module missing init()');
    }

    Sentry.init({
      dsn: DSN,
      // Set tracesSampleRate to 1.0 to capture 100% of transactions for performance monitoring.
      // We recommend adjusting this value in production
      tracesSampleRate: 0.2, // 20% sampling in production

      // Environment
      environment: runtimeEnvironment,

      // Enable debug mode in development
      debug: false,

      // Before send hook - filter sensitive data
      beforeSend(event) {
        // Don't send events in development

        // Filter out sensitive information
        if (event.request) {
          delete event.request.cookies;
          delete event.request.headers;
        }

        return event;
      },

      // Integrations
      integrations: [],
    });

    sentryEnabled = true;
    console.log('✅ Sentry initialized successfully');
  } catch (error) {
    logger.warn('Sentry initialization skipped', { message: error?.message });
    sentryEnabled = false;
  }
}

/**
 * Capture an exception
 */
export function captureException(error, context = {}) {
  if (isDevBuild) {
    console.error('🐛 [DEV] Exception:', error, context);
    return;
  }

  if (sentryEnabled && Sentry) {
    Sentry.captureException(error, {
      contexts: { custom: context },
    });
  } else {
    console.error('Exception:', error, context);
  }
}

/**
 * Capture a message
 */
export function captureMessage(message, level = 'info', context = {}) {
  if (isDevBuild) {
    console.log(`📝 [DEV] ${level.toUpperCase()}:`, message, context);
    return;
  }

  if (sentryEnabled && Sentry) {
    Sentry.captureMessage(message, {
      level,
      contexts: { custom: context },
    });
  } else {
    console.log(`[${level}]`, message, context);
  }
}

/**
 * Set user context
 */
export function setUser(user) {
  if (isDevBuild) {
    console.log('👤 [DEV] User context:', user);
    return;
  }

  if (sentryEnabled && Sentry) {
    Sentry.setUser(user);
  }
}

/**
 * Clear user context
 */
export function clearUser() {
  if (sentryEnabled && Sentry) {
    Sentry.setUser(null);
  }
}

/**
 * Add breadcrumb (for debugging context)
 */
export function addBreadcrumb(message, category = 'default', level = 'info', data = {}) {
  if (isDevBuild) {
    console.log(`🍞 [DEV] Breadcrumb [${category}]:`, message, data);
    return;
  }

  if (sentryEnabled && Sentry) {
    Sentry.addBreadcrumb({
      message,
      category,
      level,
      data,
      timestamp: Date.now() / 1000,
    });
  }
}

/**
 * Start a transaction (performance monitoring)
 */
export function startTransaction(name, operation = 'default') {
  if (!sentryEnabled || !Sentry) return null;

  try {
    return Sentry.startTransaction({
      name,
      op: operation,
    });
  } catch {
    return null;
  }
}

/**
 * Test Sentry integration (development only)
 */
export function testSentry() {
  if (!isDevBuild) {
    console.warn('Sentry test is only available in development builds');
    return;
  }

  console.log('🧪 Testing Sentry integration...');

  // Test breadcrumb
  addBreadcrumb('Test breadcrumb', 'test', 'info', { test: true });

  // Test message
  captureMessage('Test message from Sentry', 'info', { test: true });

  // Test exception
  try {
    throw new Error('Test exception from Sentry');
  } catch (error) {
    captureException(error, { test: true });
  }

  console.log('✅ Sentry test completed - check console output');
}

/**
 * Get Sentry status
 */
export function getSentryStatus() {
  return {
    enabled: sentryEnabled,
    environment: runtimeEnvironment,
    available: !!Sentry,
  };
}

// Backward-compatible alias used in App.js
export function captureError(error, context = {}) {
  return captureException(error, context);
}

// Export default object
export default {
  init: initSentry,
  captureException,
  captureError,
  captureMessage,
  setUser,
  clearUser,
  addBreadcrumb,
  startTransaction,
  test: testSentry,
  getStatus: getSentryStatus,
};
