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
  PUSH_REGISTER_URL: getExtra().PUSH_REGISTER_URL || '',
  PUSH_REGISTER_KEY: getExtra().PUSH_REGISTER_KEY || '',
  AUTH_EMAIL_API_URL: getExtra().AUTH_EMAIL_API_URL || '',
  AUTH_EMAIL_API_KEY: getExtra().AUTH_EMAIL_API_KEY || '',
  EAS_PROJECT_ID: getExtra().EAS_PROJECT_ID || getExtra()?.eas?.projectId || '',
  IAP_PREMIUM_PRODUCT_ID: getExtra().IAP_PREMIUM_PRODUCT_ID || '',
  IAP_PREMIUM_PRODUCT_IDS: getExtra().IAP_PREMIUM_PRODUCT_IDS || '',
  APP_VARIANT: String(getExtra().APP_VARIANT || 'free').toLowerCase(),
  isDev: (process?.env?.NODE_ENV ?? 'development') !== 'production',
};
