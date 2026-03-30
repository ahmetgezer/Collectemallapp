// Expo app config with dotenv support
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

/**
 * Injects env variables into `expo.extra` so they are available at runtime
 * via `expo-constants` (Constants.expoConfig.extra or Constants.manifest.extra).
 */
module.exports = ({ config }) => {
  const envExtra = {
    SENTRY_DSN: process.env.SENTRY_DSN || '',
    ENVIRONMENT: process.env.ENVIRONMENT || process.env.NODE_ENV || 'development',
    EBAY_APP_ID: process.env.EBAY_APP_ID || '',
    FIREBASE_API_KEY:
      process.env.FIREBASE_API_KEY || process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
    FIREBASE_APP_ID: process.env.FIREBASE_APP_ID || process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
    FIREBASE_PROJECT_ID:
      process.env.FIREBASE_PROJECT_ID || process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
    FIREBASE_AUTH_DOMAIN:
      process.env.FIREBASE_AUTH_DOMAIN || process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
    FIREBASE_STORAGE_BUCKET:
      process.env.FIREBASE_STORAGE_BUCKET || process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
    FIREBASE_MESSAGING_SENDER_ID:
      process.env.FIREBASE_MESSAGING_SENDER_ID ||
      process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ||
      '',
    FIREBASE_APPCHECK_SITE_KEY:
      process.env.FIREBASE_APPCHECK_SITE_KEY ||
      process.env.EXPO_PUBLIC_FIREBASE_APPCHECK_SITE_KEY ||
      '',
    GOOGLE_WEB_CLIENT_ID:
      process.env.GOOGLE_WEB_CLIENT_ID || process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '',
    RSS2JSON_API_KEY:
      process.env.RSS2JSON_API_KEY || process.env.EXPO_PUBLIC_RSS2JSON_API_KEY || '',
    ADS_URL: process.env.ADS_URL || process.env.EXPO_PUBLIC_ADS_URL || '',
    NEWS_ADS_URL: process.env.NEWS_ADS_URL || process.env.EXPO_PUBLIC_NEWS_ADS_URL || '',
    RECOMMENDATION_ADS_URL:
      process.env.RECOMMENDATION_ADS_URL || process.env.EXPO_PUBLIC_RECOMMENDATION_ADS_URL || '',
    LIBRARY_ADS_URL: process.env.LIBRARY_ADS_URL || process.env.EXPO_PUBLIC_LIBRARY_ADS_URL || '',
    PUSH_REGISTER_URL:
      process.env.PUSH_REGISTER_URL || process.env.EXPO_PUBLIC_PUSH_REGISTER_URL || '',
    PUSH_REGISTER_KEY:
      process.env.PUSH_REGISTER_KEY || process.env.EXPO_PUBLIC_PUSH_REGISTER_KEY || '',
    AUTH_EMAIL_API_URL:
      process.env.AUTH_EMAIL_API_URL || process.env.EXPO_PUBLIC_AUTH_EMAIL_API_URL || '',
    AUTH_EMAIL_API_KEY:
      process.env.AUTH_EMAIL_API_KEY || process.env.EXPO_PUBLIC_AUTH_EMAIL_API_KEY || '',
    EAS_PROJECT_ID:
      process.env.EAS_PROJECT_ID ||
      process.env.EXPO_PUBLIC_EAS_PROJECT_ID ||
      config?.extra?.eas?.projectId ||
      '',
    IAP_PREMIUM_PRODUCT_ID:
      process.env.IAP_PREMIUM_PRODUCT_ID || process.env.EXPO_PUBLIC_IAP_PREMIUM_PRODUCT_ID || '',
    IAP_PREMIUM_PRODUCT_IDS:
      process.env.IAP_PREMIUM_PRODUCT_IDS ||
      process.env.EXPO_PUBLIC_IAP_PREMIUM_PRODUCT_IDS ||
      '',
    APP_VARIANT: process.env.APP_VARIANT || process.env.EXPO_PUBLIC_APP_VARIANT || 'free',
    ADS_ENABLED:
      process.env.ADS_ENABLED ||
      process.env.EXPO_PUBLIC_ADS_ENABLED ||
      ((process.env.APP_VARIANT || process.env.EXPO_PUBLIC_APP_VARIANT) === 'pro'
        ? 'false'
        : 'true'),
  };

  const extra = {
    ...(config.extra || {}),
    ...envExtra,
  };

  // Return merged config
  return {
    ...config,
    name: config.name || "Collect 'Em All",
    slug: config.slug || 'celapp',
    extra,
  };
};
