import Constants from 'expo-constants';

// Safely read extra values across Expo SDKs
function getExtra() {
  const cfg = Constants?.expoConfig || Constants?.manifest || {};
  return cfg.extra || {};
}

export const Env = {
  SENTRY_DSN: getExtra().SENTRY_DSN || '',
  ENVIRONMENT: getExtra().ENVIRONMENT || (process?.env?.NODE_ENV ?? 'development'),
  EBAY_APP_ID: getExtra().EBAY_APP_ID || '',
  isDev: (process?.env?.NODE_ENV ?? 'development') !== 'production',
};
