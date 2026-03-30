import { Env } from '../config/env';
import { storage } from '../utils/storage';
import { setAdsPremiumOverride } from './newsAds';

const PREMIUM_ENTITLEMENT_KEY = 'premium.entitlement.v1';
const DEFAULT_PREMIUM_PRODUCT_IDS = ['pro_upgrade_lifetime'];

function normalizeIds(ids) {
  return Array.from(
    new Set(
      (Array.isArray(ids) ? ids : [])
        .map((id) => String(id || '').trim())
        .filter(Boolean)
    )
  );
}

export function getPremiumProductIds() {
  const commaList = String(Env.IAP_PREMIUM_PRODUCT_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  const singleId = String(Env.IAP_PREMIUM_PRODUCT_ID || '').trim();
  const configuredIds = normalizeIds(commaList.length ? commaList : singleId ? [singleId] : []);
  return configuredIds.length ? configuredIds : DEFAULT_PREMIUM_PRODUCT_IDS;
}

export function purchaseMatchesPremium(purchase, productIds) {
  const ids = normalizeIds(productIds);
  if (!ids.length) return false;

  const primaryId = String(purchase?.productId || purchase?.id || '').trim();
  if (primaryId && ids.includes(primaryId)) return true;

  const secondaryIds = normalizeIds(purchase?.ids);
  return secondaryIds.some((id) => ids.includes(id));
}

export async function readPremiumEntitlement() {
  const stored = await storage.get(PREMIUM_ENTITLEMENT_KEY, { active: false });
  return {
    active: stored?.active === true,
    source: String(stored?.source || '').trim(),
    updatedAt: Number(stored?.updatedAt || 0),
  };
}

export async function writePremiumEntitlement(active, source = 'unknown') {
  const normalized = {
    active: active === true,
    source: String(source || 'unknown'),
    updatedAt: Date.now(),
  };
  await storage.set(PREMIUM_ENTITLEMENT_KEY, normalized);
  setAdsPremiumOverride(normalized.active);
  return normalized;
}

export function applyPremiumAdsOverride(active) {
  setAdsPremiumOverride(active === true);
}
