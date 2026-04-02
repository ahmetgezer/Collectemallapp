import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import {
  applyPremiumAdsOverride,
  getPremiumProductIds,
  purchaseMatchesPremium,
  readPremiumEntitlement,
  writePremiumEntitlement,
} from '../services/premiumEntitlement';
import logger from '../utils/logger';

function parseErrorMessage(error, fallback = 'Unknown billing error') {
  if (!error) return fallback;
  if (typeof error?.message === 'string' && error.message.trim()) return error.message.trim();
  return String(error);
}

function isSupportedPlatform() {
  return Platform.OS === 'android' || Platform.OS === 'ios';
}

function isExpoGoRuntime() {
  const ownership = String(Constants?.appOwnership || '').toLowerCase();
  const execution = String(Constants?.executionEnvironment || '').toLowerCase();
  return ownership === 'expo' || execution === 'storeclient';
}

function createNoopSubscription() {
  return {
    remove() {},
  };
}

let cachedIapModule;
let cachedNitroAvailable;

function isNitroRuntimeAvailable() {
  if (cachedNitroAvailable !== undefined) return cachedNitroAvailable;
  try {
    const nitro = require('react-native-nitro-modules');
    cachedNitroAvailable = typeof nitro?.NitroModules?.createHybridObject === 'function';
  } catch (error) {
    cachedNitroAvailable = false;
    if (__DEV__) {
      logger.warn('react-native-nitro-modules unavailable', { error: parseErrorMessage(error) });
    }
  }
  return cachedNitroAvailable;
}

function loadIapModule() {
  if (cachedIapModule !== undefined) return cachedIapModule;

  if (!isSupportedPlatform()) {
    cachedIapModule = null;
    return cachedIapModule;
  }
  if (isExpoGoRuntime()) {
    cachedIapModule = null;
    return cachedIapModule;
  }
  if (!isNitroRuntimeAvailable()) {
    cachedIapModule = null;
    return cachedIapModule;
  }

  try {
    const iap = require('react-native-iap');
    cachedIapModule = {
      ErrorCode: iap?.ErrorCode || {},
      endConnection: iap?.endConnection,
      fetchProducts: iap?.fetchProducts,
      finishTransaction: iap?.finishTransaction,
      getAvailablePurchases: iap?.getAvailablePurchases,
      initConnection: iap?.initConnection,
      purchaseErrorListener:
        typeof iap?.purchaseErrorListener === 'function'
          ? iap.purchaseErrorListener
          : () => createNoopSubscription(),
      purchaseUpdatedListener:
        typeof iap?.purchaseUpdatedListener === 'function'
          ? iap.purchaseUpdatedListener
          : () => createNoopSubscription(),
      requestPurchase: iap?.requestPurchase,
      restorePurchases: iap?.restorePurchases,
    };
  } catch (error) {
    cachedIapModule = null;
    if (__DEV__) {
      logger.warn('react-native-iap unavailable', { error: parseErrorMessage(error) });
    }
  }

  return cachedIapModule;
}

export function usePremiumAccess() {
  const [connected, setConnected] = useState(false);
  const [premium, setPremium] = useState(false);
  const [purchasePending, setPurchasePending] = useState(false);
  const [syncing, setSyncing] = useState(true);
  const [products, setProducts] = useState([]);
  const [lastError, setLastError] = useState('');

  const productIds = useMemo(() => getPremiumProductIds(), []);
  const productIdsRef = useRef(productIds);
  productIdsRef.current = productIds;

  const premiumProduct = useMemo(() => {
    if (!Array.isArray(products) || !products.length) return null;
    const byConfig = products.find((item) => productIds.includes(String(item?.id || '').trim()));
    return byConfig || products[0] || null;
  }, [products, productIds]);

  const setPremiumEntitlement = useCallback(async (active, source) => {
    setPremium(active === true);
    await writePremiumEntitlement(active === true, source);
  }, []);

  const syncPurchasesFromStore = useCallback(async () => {
    if (!isSupportedPlatform()) return { matched: false };
    const iap = loadIapModule();
    if (!iap) return { matched: false, error: 'iap_unavailable' };
    if (typeof iap.fetchProducts !== 'function' || typeof iap.getAvailablePurchases !== 'function') {
      return { matched: false, error: 'iap_unavailable' };
    }

    try {
      if (productIds.length) {
        const fetched = await iap.fetchProducts({ skus: productIds, type: 'in-app' });
        const normalized = Array.isArray(fetched)
          ? fetched.filter((item) => String(item?.type || '') === 'in-app')
          : [];
        setProducts(normalized);
      }

      const purchases = await iap.getAvailablePurchases({
        alsoPublishToEventListenerIOS: false,
        onlyIncludeActiveItemsIOS: true,
      });
      const hasPremium = Array.isArray(purchases)
        ? purchases.some((purchase) => purchaseMatchesPremium(purchase, productIdsRef.current))
        : false;

      if (hasPremium) {
        await setPremiumEntitlement(true, 'store_sync');
      }

      return { matched: hasPremium };
    } catch (error) {
      logger.warn('Premium store sync failed', { error: parseErrorMessage(error) });
      return { matched: false, error: parseErrorMessage(error) };
    }
  }, [productIds, setPremiumEntitlement]);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const stored = await readPremiumEntitlement();
        if (!active) return;
        setPremium(stored.active === true);
        applyPremiumAdsOverride(stored.active === true);
      } catch (error) {
        if (__DEV__) {
          logger.warn('Premium entitlement read failed', { error: parseErrorMessage(error) });
        }
      } finally {
        if (active) setSyncing(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isSupportedPlatform()) {
      setConnected(false);
      return () => {};
    }
    const iap = loadIapModule();
    if (!iap || typeof iap.initConnection !== 'function') {
      setConnected(false);
      return () => {};
    }

    let active = true;
    let updateSub = null;
    let errorSub = null;

    const initializeIap = async () => {
      try {
        const ok = await iap.initConnection();
        if (!active) return;
        setConnected(ok === true);

        updateSub = iap.purchaseUpdatedListener(async (purchase) => {
          try {
            if (typeof iap.finishTransaction === 'function') {
              await iap.finishTransaction({ purchase, isConsumable: false });
            }
          } catch (error) {
            if (__DEV__) {
              logger.warn('finishTransaction failed', { error: parseErrorMessage(error) });
            }
          }

          const matched = purchaseMatchesPremium(purchase, productIdsRef.current);
          if (matched) {
            await setPremiumEntitlement(true, 'purchase');
          }
          setPurchasePending(false);
        });

        errorSub = iap.purchaseErrorListener((error) => {
          if (error?.code !== iap.ErrorCode?.UserCancelled) {
            setLastError(parseErrorMessage(error));
            if (__DEV__) {
              logger.warn('purchaseError', { code: error?.code, message: error?.message });
            }
          }
          setPurchasePending(false);
        });

        await syncPurchasesFromStore();
      } catch (error) {
        if (!active) return;
        setConnected(false);
        setLastError(parseErrorMessage(error));
        setPurchasePending(false);
      }
    };

    initializeIap();

    return () => {
      active = false;
      try {
        updateSub?.remove?.();
      } catch {}
      try {
        errorSub?.remove?.();
      } catch {}
      if (typeof iap.endConnection === 'function') {
        iap.endConnection().catch(() => {});
      }
    };
  }, [setPremiumEntitlement, syncPurchasesFromStore]);

  const purchasePremium = useCallback(async () => {
    if (premium) return { status: 'already_premium' };
    if (!isSupportedPlatform()) return { status: 'unsupported_platform' };
    const iap = loadIapModule();
    if (!iap || typeof iap.requestPurchase !== 'function') return { status: 'iap_not_ready' };
    if (!connected) return { status: 'iap_not_ready' };
    if (!productIds.length) return { status: 'missing_product_id' };

    const productId = String(premiumProduct?.id || productIds[0] || '').trim();
    if (!productId) return { status: 'missing_product_id' };

    setLastError('');
    setPurchasePending(true);
    try {
      await iap.requestPurchase({
        type: 'in-app',
        request:
          Platform.OS === 'android'
            ? { google: { skus: [productId] } }
            : { apple: { sku: productId } },
      });
      return { status: 'started' };
    } catch (error) {
      const code = String(error?.code || '').trim();
      if (code === iap.ErrorCode?.UserCancelled) {
        setPurchasePending(false);
        return { status: 'user_cancelled' };
      }
      const message = parseErrorMessage(error);
      setLastError(message);
      setPurchasePending(false);
      return { status: 'error', message };
    }
  }, [connected, premium, premiumProduct?.id, productIds]);

  const restorePremium = useCallback(async () => {
    if (!isSupportedPlatform()) return { status: 'unsupported_platform' };
    const iap = loadIapModule();
    if (!iap || typeof iap.restorePurchases !== 'function') return { status: 'iap_not_ready' };
    if (!connected) return { status: 'iap_not_ready' };

    setLastError('');
    setPurchasePending(true);
    try {
      await iap.restorePurchases();
      const syncResult = await syncPurchasesFromStore();
      setPurchasePending(false);
      return syncResult?.matched ? { status: 'restored' } : { status: 'not_found' };
    } catch (error) {
      const message = parseErrorMessage(error);
      setLastError(message);
      setPurchasePending(false);
      return { status: 'error', message };
    }
  }, [connected, syncPurchasesFromStore]);

  return {
    isPremium: premium,
    connected,
    syncing,
    purchasePending,
    lastError,
    premiumProductId: premiumProduct?.id || null,
    premiumPriceLabel: premiumProduct?.displayPrice || null,
    purchasePremium,
    restorePremium,
    refreshPremium: syncPurchasesFromStore,
  };
}

export default usePremiumAccess;
