import * as Sentry from '@sentry/react-native';
import Constants from 'expo-constants';

// Initialize Sentry only in production builds and when DSN is provided
try {
  const extra = Constants?.expoConfig?.extra || Constants?.manifest?.extra || {};
  const DSN = extra?.SENTRY_DSN;
  const isDev = process.env.NODE_ENV === 'development' || !!__DEV__;
  const ENVIRONMENT = extra?.ENVIRONMENT || (isDev ? 'development' : 'production');

  if (!isDev && DSN) {
    Sentry.init({
      dsn: DSN,
      environment: ENVIRONMENT,
      enableAutoSessionTracking: true,
      tracesSampleRate: 0.1,
      enableNative: true,
    });
  }
} catch (e) {
  // Avoid crashing if constants not available; noop in dev
}

export default Sentry;
