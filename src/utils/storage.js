import AsyncStorage from '@react-native-async-storage/async-storage';
import logger from './logger';

const MOJIBAKE_MAP = [
  ['\u00C3\u00A7', '\u00E7'],
  ['\u00C3\u0087', '\u00C7'],
  ['\u00C4\u00B1', '\u0131'],
  ['\u00C4\u00B0', '\u0130'],
  ['\u00C4\u009F', '\u011F'],
  ['\u00C4\u009E', '\u011E'],
  ['\u00C3\u00B6', '\u00F6'],
  ['\u00C3\u0096', '\u00D6'],
  ['\u00C3\u00BC', '\u00FC'],
  ['\u00C3\u009C', '\u00DC'],
  ['\u00C5\u009F', '\u015F'],
  ['\u00C5\u009E', '\u015E'],
  ['\u00E2\u20AC\u2122', '\u2019'],
  ['\u00E2\u20AC\u201C', '\u201C'],
  ['\u00E2\u20AC\u009D', '\u201D'],
  ['\u00E2\u20AC\u2013', '\u2013'],
  ['\u00E2\u20AC\u2014', '\u2014'],
  ['\u00E2\u20AC\u2026', '\u2026'],
];

function fixMojibake(value) {
  if (typeof value !== 'string') return value;
  let next = value;
  for (const [from, to] of MOJIBAKE_MAP) {
    if (next.includes(from)) next = next.split(from).join(to);
  }
  return next;
}

function normalizeStoredValue(value) {
  if (typeof value === 'string') return fixMojibake(value);
  if (Array.isArray(value)) return value.map(normalizeStoredValue);
  if (value && typeof value === 'object') {
    const next = {};
    Object.keys(value).forEach((key) => {
      next[key] = normalizeStoredValue(value[key]);
    });
    return next;
  }
  return value;
}

export const storage = {
  async get(key, fallback) {
    try {
      const raw = await AsyncStorage.getItem(key);
      if (raw == null) return fallback;
      const parsed = JSON.parse(raw);
      return normalizeStoredValue(parsed ?? fallback);
    } catch (err) {
      logger.error('Storage get error:', { key, error: err.message });
      return fallback;
    }
  },
  async set(key, value) {
    try {
      const json = JSON.stringify(value);
      await AsyncStorage.setItem(key, json);
      // Only log in dev for large operations
      if (__DEV__ && json.length > 50000) {
        logger.debug('Storage set (large):', { key, size: `${(json.length / 1024).toFixed(2)}KB` });
      }
    } catch (err) {
      logger.error('Storage set error:', { key, error: err.message });
      throw err;
    }
  },
  async del(key) {
    try {
      await AsyncStorage.removeItem(key);
      logger.debug('Storage delete:', { key });
    } catch (err) {
      logger.error('Storage delete error:', { key, error: err.message });
    }
  },
};
