// src/services/ebayService.js
// eBay ürün arama ve fiyat çekme servisi (Finding API)

import { Env } from '../config/env';
import { storage } from '../utils/storage';

const FALLBACK_EBAY_APP_ID = 'AhmetGez-Collecte-PRD-60ea75066-bd817890';
const EBAY_APP_ID = Env.EBAY_APP_ID || FALLBACK_EBAY_APP_ID; // Prod'da gizli tutun / kullanıcıya özel olmalı
const EBAY_FINDING_API = 'https://svcs.ebay.com/services/search/FindingService/v1';

const DEFAULT_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 saat
const DEFAULT_BACKOFF_MS = 5 * 60 * 1000; // 5 dk (RateLimiter 500 döndürüyor)

const memCache = new Map(); // key -> { averagePrice, ts }
let memBackoffUntil = 0;
const inFlight = new Map(); // key -> Promise

function normalizeQuery(query) {
  return String(query || '')
    .trim()
    .toLowerCase();
}

function cacheKey(query) {
  return `ebay.price.${EBAY_APP_ID}.${normalizeQuery(query)}`;
}

function isRateLimitPayload(data) {
  const err = data?.errorMessage?.[0]?.error?.[0];
  const subdomain = String(err?.subdomain?.[0] || '');
  const message = String(err?.message?.[0] || '');
  return subdomain === 'RateLimiter' || /exceeded/i.test(message);
}

async function getCached(query, ttlMs) {
  const key = cacheKey(query);
  const inMem = memCache.get(key);
  if (inMem && Date.now() - inMem.ts <= ttlMs) return inMem;

  const fromDisk = await storage.get(key, null);
  if (fromDisk && typeof fromDisk === 'object' && typeof fromDisk.averagePrice === 'number') {
    if (Date.now() - Number(fromDisk.ts || 0) <= ttlMs) {
      memCache.set(key, fromDisk);
      return fromDisk;
    }
  }
  return null;
}

async function setCached(query, averagePrice) {
  const key = cacheKey(query);
  const v = { averagePrice, ts: Date.now() };
  memCache.set(key, v);
  await storage.set(key, v);
}

/**
 * eBay'de ürün araması yapar ve ortalama fiyatı döndürür
 * @param {string} query - ürün adı veya anahtar kelime
 * @param {{ force?: boolean, ttlMs?: number }} [options]
 * @returns {Promise<{averagePrice: number, items: Array, cached?: boolean, rateLimited?: boolean}>}
 */
export async function fetchEbayPrice(query, options = {}) {
  const ttlMs = Number.isFinite(options.ttlMs) ? options.ttlMs : DEFAULT_CACHE_TTL_MS;
  const force = Boolean(options.force);
  const qNorm = normalizeQuery(query);
  if (!qNorm) return { averagePrice: 0, items: [] };

  const inFlightKey = cacheKey(qNorm);
  if (!force && inFlight.has(inFlightKey)) {
    return inFlight.get(inFlightKey);
  }

  // eBay rate limit'e takıldıysak bir süre yeni istek atmayalım.
  const backoffKey = `ebay.backoffUntil.${EBAY_APP_ID}`;
  if (!force) {
    if (!memBackoffUntil) {
      memBackoffUntil = Number((await storage.get(backoffKey, 0)) || 0);
    }

    const cached = await getCached(qNorm, ttlMs);
    if (cached) return { averagePrice: cached.averagePrice, items: [], cached: true };

    if (Date.now() < memBackoffUntil) {
      return { averagePrice: 0, items: [], rateLimited: true, backoffUntil: memBackoffUntil };
    }
  }

  async function doSearch(q) {
    const params = new URLSearchParams({
      'OPERATION-NAME': 'findItemsByKeywords',
      'SERVICE-VERSION': '1.0.0',
      'SECURITY-APPNAME': EBAY_APP_ID,
      'RESPONSE-DATA-FORMAT': 'JSON',
      keywords: q,
      'paginationInput.entriesPerPage': '10',
      'GLOBAL-ID': 'EBAY-US',
    });
    const url = `${EBAY_FINDING_API}?${params.toString()}`;

    const res = await fetch(url);
    const data = await res.json().catch(() => ({}));

    if (!res.ok && isRateLimitPayload(data)) {
      const until = Date.now() + DEFAULT_BACKOFF_MS;
      memBackoffUntil = until;
      await storage.set(backoffKey, until);
      return { items: [], rateLimited: true, backoffUntil: until };
    }

    const items = data?.findItemsByKeywordsResponse?.[0]?.searchResult?.[0]?.item || [];
    return { items, rateLimited: false, backoffUntil: 0 };
  }

  const runner = (async () => {
    try {
      let { items, rateLimited, backoffUntil } = await doSearch(query);

      if (!rateLimited && items.length === 0 && typeof query === 'string') {
        const fallback = query
          .replace(/[:\-’“"|].*$/, '')
          .replace(/\(.*?\)/g, '')
          .replace(/[^\w\s]/g, '')
          .replace(/\s{2,}/g, ' ')
          .trim();

        if (fallback && fallback.length > 2 && fallback !== query) {
          const next = await doSearch(fallback);
          items = next.items;
          rateLimited = next.rateLimited;
          backoffUntil = next.backoffUntil;
        }
      }

      if (rateLimited) {
        const cached = await getCached(qNorm, ttlMs);
        if (cached) {
          return {
            averagePrice: cached.averagePrice,
            items: [],
            cached: true,
            rateLimited: true,
            backoffUntil,
          };
        }
        return { averagePrice: 0, items: [], rateLimited: true, backoffUntil };
      }

      const prices = items
        .map((it) => parseFloat(it.sellingStatus?.[0]?.currentPrice?.[0]?.__value__ || 0))
        .filter((n) => n > 0);

      const averagePrice = prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;

      if (averagePrice > 0 && !force) {
        await setCached(qNorm, averagePrice);
      }
      if (memBackoffUntil) {
        memBackoffUntil = 0;
        await storage.set(backoffKey, 0);
      }

      return { averagePrice, items, backoffUntil: 0 };
    } catch (err) {
      console.log('[eBay] Hata:', err);
      return { averagePrice: 0, items: [] };
    }
  })();

  if (!force) inFlight.set(inFlightKey, runner);
  try {
    return await runner;
  } finally {
    if (!force) inFlight.delete(inFlightKey);
  }
}
