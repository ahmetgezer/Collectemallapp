import Constants from 'expo-constants';

const DEFAULT_SPONSOR_IMAGE = require('../../ads/news_ads/sponsored-1200x675.png');
const DEFAULT_RECOMMENDATION_IMAGE = require('../../ads/recommendation_ads/sponsored-1200x675.png');
const DEFAULT_LIBRARY_IMAGE = require('../../ads/library_ads/sponsored-1200x675.png');
const DEFAULT_AD = {
  id: 'sponsor-default',
  labelKey: 'news.sponsored',
  titleKey: 'news.sponsoredTitle',
  subtitleKey: 'news.sponsoredSubtitle',
  linkKey: 'news.sponsoredLink',
  image: DEFAULT_SPONSOR_IMAGE,
  sponsored: true,
};

const DEFAULT_RECOMMENDATION_AD = {
  id: 'recommendation-default',
  labelKey: 'recommendationModal.sponsoredLabel',
  titleKey: 'recommendationModal.sponsoredTitle',
  subtitleKey: 'recommendationModal.sponsoredSubtitle',
  linkKey: 'recommendationModal.sponsoredLink',
  ctaTextKey: 'recommendationModal.sponsoredCta',
  image: DEFAULT_RECOMMENDATION_IMAGE,
  sponsored: true,
};

const DEFAULT_LIBRARY_AD = {
  id: 'library-default',
  labelKey: 'recommendationModal.sponsoredLabel',
  titleKey: 'recommendationModal.sponsoredTitle',
  subtitleKey: 'recommendationModal.sponsoredSubtitle',
  linkKey: 'recommendationModal.sponsoredLink',
  ctaTextKey: 'recommendationModal.sponsoredCta',
  image: DEFAULT_LIBRARY_IMAGE,
  sponsored: true,
};

const cachedNewsAdsByKey = {};
const cachedNewsAtByKey = {};
const CACHE_TTL = 60 * 1000;
const recommendationShownByKey = {};
const cachedRecommendationAdsByKey = {};
const cachedRecommendationAtByKey = {};
const cachedLibraryAdsByKey = {};
const cachedLibraryAtByKey = {};
let cachedConfig = null;
let cachedConfigAt = 0;
const REQUEST_CACHE_BUST_BUCKET_MS = 60 * 1000;
let premiumAdsOverride = null;

export function setAdsPremiumOverride(value) {
  if (value === null || value === undefined) {
    premiumAdsOverride = null;
    return;
  }
  premiumAdsOverride = value === true;
}

function parseBooleanFlag(value, fallback = true) {
  if (typeof value === 'boolean') return value;
  if (typeof value !== 'string') return fallback;
  const v = value.trim().toLowerCase();
  if (v === '1' || v === 'true' || v === 'yes' || v === 'on') return true;
  if (v === '0' || v === 'false' || v === 'no' || v === 'off') return false;
  return fallback;
}

function areAdsEnabled() {
  if (premiumAdsOverride === true) return false;

  const extraFlag =
    Constants?.expoConfig?.extra?.ADS_ENABLED ??
    Constants?.manifest?.extra?.ADS_ENABLED ??
    process.env.EXPO_PUBLIC_ADS_ENABLED ??
    process.env.ADS_ENABLED;

  const variant = String(
    Constants?.expoConfig?.extra?.APP_VARIANT ??
      Constants?.manifest?.extra?.APP_VARIANT ??
      process.env.EXPO_PUBLIC_APP_VARIANT ??
      process.env.APP_VARIANT ??
      ''
  )
    .trim()
    .toLowerCase();

  if (variant === 'pro') return false;
  return parseBooleanFlag(extraFlag, true);
}

function getAdsUrl() {
  return (
    Constants?.expoConfig?.extra?.NEWS_ADS_URL ||
    Constants?.manifest?.extra?.NEWS_ADS_URL ||
    process.env.EXPO_PUBLIC_NEWS_ADS_URL ||
    process.env.NEWS_ADS_URL ||
    ''
  );
}

function getUnifiedAdsUrl() {
  return (
    Constants?.expoConfig?.extra?.ADS_URL ||
    Constants?.manifest?.extra?.ADS_URL ||
    process.env.EXPO_PUBLIC_ADS_URL ||
    process.env.ADS_URL ||
    ''
  );
}

function getRecommendationAdsUrl() {
  return (
    Constants?.expoConfig?.extra?.RECOMMENDATION_ADS_URL ||
    Constants?.manifest?.extra?.RECOMMENDATION_ADS_URL ||
    process.env.EXPO_PUBLIC_RECOMMENDATION_ADS_URL ||
    process.env.RECOMMENDATION_ADS_URL ||
    ''
  );
}

function getLibraryAdsUrl() {
  return (
    Constants?.expoConfig?.extra?.LIBRARY_ADS_URL ||
    Constants?.manifest?.extra?.LIBRARY_ADS_URL ||
    process.env.EXPO_PUBLIC_LIBRARY_ADS_URL ||
    process.env.LIBRARY_ADS_URL ||
    ''
  );
}

function getCacheKey(collectionType) {
  return collectionType || 'default';
}

async function fetchWithTimeout(url, { ms = 7000 } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

function addQueryParam(url, key, value) {
  if (!url || typeof url !== 'string') return url;
  if (value === undefined || value === null || value === '') return url;

  try {
    const u = new URL(url);
    u.searchParams.set(key, String(value));
    return u.toString();
  } catch {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`;
  }
}

function buildCacheBustedUrl(url) {
  const bucket = Math.floor(Date.now() / REQUEST_CACHE_BUST_BUCKET_MS);
  return addQueryParam(url, 'cb', bucket);
}

function withImageVersion(image, versionToken) {
  const isRemoteImage = typeof image === 'string' && /^https?:\/\//i.test(image);
  if (!isRemoteImage) return image;
  return addQueryParam(image, 'v', versionToken);
}

function normalizeItems(items, prefix, { configVersion, slotVersion } = {}) {
  if (!Array.isArray(items) || !items.length) return [];
  return items.map((item, idx) => ({
    id: item.id || `${prefix}-${idx}`,
    label: item.label || item.badge || item.sponsoredLabel,
    labelKey: item.labelKey || item.badgeKey || item.sponsoredLabelKey,
    source: item.source || item.host || item.sourceText,
    sourceKey: item.sourceKey || item.hostKey,
    title: item.title,
    subtitle: item.subtitle,
    titleKey: item.titleKey,
    subtitleKey: item.subtitleKey,
    linkKey: item.linkKey,
    link: item.link,
    ctaText: item.ctaText,
    ctaTextKey: item.ctaTextKey,
    image: withImageVersion(
      item.image || item.imageUrl || item.thumbnail || item.thumb || null,
      item.imageVersion || slotVersion || configVersion || null
    ),
    sponsored: true,
  }));
}

async function getUnifiedAdsConfig() {
  const now = Date.now();
  if (cachedConfig && now - cachedConfigAt < CACHE_TTL) return cachedConfig;

  const url = getUnifiedAdsUrl();
  if (__DEV__) {
    console.log('[ads] unified url:', url || '(empty)');
  }
  if (!url) {
    cachedConfig = null;
    cachedConfigAt = now;
    return null;
  }

  try {
    const res = await fetchWithTimeout(buildCacheBustedUrl(url), { ms: 7000 });
    if (__DEV__) {
      console.log('[ads] unified fetch status:', res.status);
    }
    if (!res.ok) throw new Error('ads config fetch failed');
    const json = await res.json();
    if (__DEV__) {
      const newsCount = Array.isArray(json?.news?.items) ? json.news.items.length : 0;
      const comicsNewsCount = Array.isArray(json?.comics?.news?.items)
        ? json.comics.news.items.length
        : 0;
      console.log('[ads] unified keys:', Object.keys(json || {}));
      console.log('[ads] unified counts:', { news: newsCount, comicsNews: comicsNewsCount });
    }
    cachedConfig = json && typeof json === 'object' ? json : null;
    cachedConfigAt = now;
    return cachedConfig;
  } catch (err) {
    if (__DEV__) {
      console.log('[ads] unified fetch failed:', err?.message || err);
    }
    cachedConfig = null;
    cachedConfigAt = now;
    return null;
  }
}

function getSlotItems(config, collectionType, slotKey, defaults, prefix) {
  const typedSlot =
    collectionType && config?.[collectionType] && typeof config[collectionType] === 'object'
      ? config[collectionType][slotKey] ||
        (slotKey === 'list' ? config[collectionType].library : null)
      : null;
  const slot = typedSlot || config?.[slotKey] || (slotKey === 'list' ? config?.library : null);
  if (slot && slot.enabled === false) return [];
  const configVersion = config?.version || config?.updatedAt || null;
  const slotVersion = slot?.version || null;
  const items = normalizeItems(slot?.items, prefix, { configVersion, slotVersion });
  return items.length ? items : defaults;
}

export async function getNewsAds(collectionType) {
  if (!areAdsEnabled()) return [];

  const now = Date.now();
  const cacheKey = getCacheKey(collectionType);
  if (cachedNewsAdsByKey[cacheKey] && now - cachedNewsAtByKey[cacheKey] < CACHE_TTL) {
    return cachedNewsAdsByKey[cacheKey];
  }

  const unifiedConfig = await getUnifiedAdsConfig();
  if (unifiedConfig) {
    cachedNewsAdsByKey[cacheKey] = getSlotItems(
      unifiedConfig,
      collectionType,
      'news',
      [DEFAULT_AD],
      'sponsor'
    );
    cachedNewsAtByKey[cacheKey] = now;
    return cachedNewsAdsByKey[cacheKey];
  }

  const url = getAdsUrl();
  if (!url) {
    cachedNewsAdsByKey[cacheKey] = [DEFAULT_AD];
    cachedNewsAtByKey[cacheKey] = now;
    return cachedNewsAdsByKey[cacheKey];
  }

  try {
    const res = await fetchWithTimeout(buildCacheBustedUrl(url), { ms: 7000 });
    if (!res.ok) throw new Error('ads fetch failed');
    const json = await res.json();
    if (json?.enabled === false) {
      cachedNewsAdsByKey[cacheKey] = [];
      cachedNewsAtByKey[cacheKey] = now;
      return cachedNewsAdsByKey[cacheKey];
    }
    const items = Array.isArray(json?.items) ? json.items : [];
    const configVersion = json?.version || json?.updatedAt || null;
    cachedNewsAdsByKey[cacheKey] = items.length
      ? items.map((item, idx) => ({
          id: item.id || `sponsor-${idx}`,
          label: item.label || item.badge || item.sponsoredLabel,
          labelKey: item.labelKey || item.badgeKey || item.sponsoredLabelKey,
          source: item.source || item.host || item.sourceText,
          sourceKey: item.sourceKey || item.hostKey,
          title: item.title,
          subtitle: item.subtitle,
          link: item.link,
          image: withImageVersion(
            item.image || item.imageUrl || item.thumbnail || item.thumb || null,
            item.imageVersion || configVersion
          ),
          sponsored: true,
        }))
      : [DEFAULT_AD];
    cachedNewsAtByKey[cacheKey] = now;
    return cachedNewsAdsByKey[cacheKey];
  } catch {
    cachedNewsAdsByKey[cacheKey] = [DEFAULT_AD];
    cachedNewsAtByKey[cacheKey] = now;
    return cachedNewsAdsByKey[cacheKey];
  }
}

export async function getRecommendationAds(collectionType) {
  if (!areAdsEnabled()) return [];

  const now = Date.now();
  const cacheKey = getCacheKey(collectionType);
  if (
    cachedRecommendationAdsByKey[cacheKey] &&
    now - cachedRecommendationAtByKey[cacheKey] < CACHE_TTL
  ) {
    return cachedRecommendationAdsByKey[cacheKey];
  }

  const unifiedConfig = await getUnifiedAdsConfig();
  if (unifiedConfig) {
    cachedRecommendationAdsByKey[cacheKey] = getSlotItems(
      unifiedConfig,
      collectionType,
      'recommendations',
      [DEFAULT_RECOMMENDATION_AD],
      'recommendation'
    );
    cachedRecommendationAtByKey[cacheKey] = now;
    return cachedRecommendationAdsByKey[cacheKey];
  }

  const url = getRecommendationAdsUrl();
  if (!url) {
    cachedRecommendationAdsByKey[cacheKey] = [DEFAULT_RECOMMENDATION_AD];
    cachedRecommendationAtByKey[cacheKey] = now;
    return cachedRecommendationAdsByKey[cacheKey];
  }

  try {
    const res = await fetchWithTimeout(buildCacheBustedUrl(url), { ms: 7000 });
    if (!res.ok) throw new Error('ads fetch failed');
    const json = await res.json();
    if (json?.enabled === false) {
      cachedRecommendationAdsByKey[cacheKey] = [];
      cachedRecommendationAtByKey[cacheKey] = now;
      return cachedRecommendationAdsByKey[cacheKey];
    }
    const items = Array.isArray(json?.items) ? json.items : [];
    const configVersion = json?.version || json?.updatedAt || null;
    cachedRecommendationAdsByKey[cacheKey] = items.length
      ? items.map((item, idx) => ({
          id: item.id || `recommendation-${idx}`,
          label: item.label || item.badge || item.sponsoredLabel,
          labelKey: item.labelKey || item.badgeKey || item.sponsoredLabelKey,
          title: item.title,
          subtitle: item.subtitle,
          link: item.link,
          ctaText: item.ctaText,
          ctaTextKey: item.ctaTextKey,
          image: withImageVersion(
            item.image || item.imageUrl || item.thumbnail || item.thumb || null,
            item.imageVersion || configVersion
          ),
          sponsored: true,
        }))
      : [DEFAULT_RECOMMENDATION_AD];
    cachedRecommendationAtByKey[cacheKey] = now;
    return cachedRecommendationAdsByKey[cacheKey];
  } catch {
    cachedRecommendationAdsByKey[cacheKey] = [DEFAULT_RECOMMENDATION_AD];
    cachedRecommendationAtByKey[cacheKey] = now;
    return cachedRecommendationAdsByKey[cacheKey];
  }
}

export async function getLibraryAds(collectionType) {
  if (!areAdsEnabled()) return [];

  const now = Date.now();
  const cacheKey = getCacheKey(collectionType);
  if (cachedLibraryAdsByKey[cacheKey] && now - cachedLibraryAtByKey[cacheKey] < CACHE_TTL) {
    return cachedLibraryAdsByKey[cacheKey];
  }

  const unifiedConfig = await getUnifiedAdsConfig();
  if (unifiedConfig) {
    cachedLibraryAdsByKey[cacheKey] = getSlotItems(
      unifiedConfig,
      collectionType,
      'list',
      [DEFAULT_LIBRARY_AD],
      'library'
    );
    cachedLibraryAtByKey[cacheKey] = now;
    return cachedLibraryAdsByKey[cacheKey];
  }

  const url = getLibraryAdsUrl();
  if (!url) {
    cachedLibraryAdsByKey[cacheKey] = [DEFAULT_LIBRARY_AD];
    cachedLibraryAtByKey[cacheKey] = now;
    return cachedLibraryAdsByKey[cacheKey];
  }

  try {
    const res = await fetchWithTimeout(buildCacheBustedUrl(url), { ms: 7000 });
    if (!res.ok) throw new Error('ads fetch failed');
    const json = await res.json();
    if (json?.enabled === false) {
      cachedLibraryAdsByKey[cacheKey] = [];
      cachedLibraryAtByKey[cacheKey] = now;
      return cachedLibraryAdsByKey[cacheKey];
    }
    const items = Array.isArray(json?.items) ? json.items : [];
    const configVersion = json?.version || json?.updatedAt || null;
    cachedLibraryAdsByKey[cacheKey] = items.length
      ? items.map((item, idx) => ({
          id: item.id || `library-${idx}`,
          label: item.label || item.badge || item.sponsoredLabel,
          labelKey: item.labelKey || item.badgeKey || item.sponsoredLabelKey,
          title: item.title,
          subtitle: item.subtitle,
          link: item.link,
          ctaText: item.ctaText,
          ctaTextKey: item.ctaTextKey,
          image: withImageVersion(
            item.image || item.imageUrl || item.thumbnail || item.thumb || null,
            item.imageVersion || configVersion
          ),
          sponsored: true,
        }))
      : [DEFAULT_LIBRARY_AD];
    cachedLibraryAtByKey[cacheKey] = now;
    return cachedLibraryAdsByKey[cacheKey];
  } catch {
    cachedLibraryAdsByKey[cacheKey] = [DEFAULT_LIBRARY_AD];
    cachedLibraryAtByKey[cacheKey] = now;
    return cachedLibraryAdsByKey[cacheKey];
  }
}

export async function getRecommendationAdOnce(collectionType) {
  if (!areAdsEnabled()) return null;

  const cacheKey = getCacheKey(collectionType);
  if (recommendationShownByKey[cacheKey]) return null;
  const ads = await getRecommendationAds(collectionType);
  const first = Array.isArray(ads) ? ads[0] : null;
  if (!first) return null;
  recommendationShownByKey[cacheKey] = true;
  return first;
}
