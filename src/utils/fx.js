// FX (Foreign Exchange) utilities

import { getBackoffTracker } from './backoff';
import { logFXError } from './errorLogger';

export const USD_DEFAULT = 40.66;

async function fetchWithTimeout(url, { ms = 8000 } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    return r;
  } finally {
    clearTimeout(t);
  }
}

export async function tryFXProvidersMulti() {
  const tracker = getBackoffTracker('fx', { baseDelayMs: 2000, maxDelayMs: 120000 });

  if (!tracker.canAttempt()) {
    const backoff = tracker.getBackoffDelay();
    console.log(
      `💱 FX: Backoff active, using fallback rates (retry in ${Math.ceil(backoff / 1000)}s)`
    );
    return {
      USDTRY: 34.5,
      EURTRY: 37.8,
      GBPTRY: 43.2,
      provider: 'fallback (backoff)',
    };
  }

  // 1) exchangerate.host
  try {
    const r1 = await fetchWithTimeout(
      'https://api.exchangerate.host/latest?base=USD&symbols=TRY,EUR,GBP',
      { ms: 15000 }
    );
    if (r1.ok) {
      const j1 = await r1.json();
      const USDTRY = Number(j1?.rates?.TRY);

      // EUR ve GBP için TRY bazlı ek istek
      const [r2, r3] = await Promise.all([
        fetchWithTimeout('https://api.exchangerate.host/latest?base=EUR&symbols=TRY', {
          ms: 15000,
        }),
        fetchWithTimeout('https://api.exchangerate.host/latest?base=GBP&symbols=TRY', {
          ms: 15000,
        }),
      ]);
      const j2 = r2.ok ? await r2.json() : null;
      const j3 = r3.ok ? await r3.json() : null;

      const EURTRY = Number(j2?.rates?.TRY);
      const GBPTRY = Number(j3?.rates?.TRY);
      if (Number.isFinite(USDTRY)) {
        tracker.recordSuccess('exchangerate.host');
        return { USDTRY, EURTRY, GBPTRY, provider: 'exchangerate.host' };
      }
    }
  } catch (e) {
    logFXError('exchangerate.host failed', { error: e.message });
  }

  // 2) open.er-api.com (yedek)
  try {
    const rr = await fetchWithTimeout('https://open.er-api.com/v6/latest/TRY', { ms: 15000 });
    if (rr.ok) {
      const jj = await rr.json();
      const TRYUSD = Number(jj?.rates?.USD);
      const TRYEUR = Number(jj?.rates?.EUR);
      const TRYGBP = Number(jj?.rates?.GBP);
      if ([TRYUSD, TRYEUR, TRYGBP].every((n) => Number.isFinite(n) && n > 0)) {
        tracker.recordSuccess('open.er-api.com');
        return {
          USDTRY: 1 / TRYUSD,
          EURTRY: 1 / TRYEUR,
          GBPTRY: 1 / TRYGBP,
          provider: 'open.er-api.com',
        };
      }
    }
  } catch (e) {
    logFXError('open.er-api.com failed', { error: e.message });
  }

  tracker.recordFailure();
  logFXError('All FX providers failed', { health: tracker.getHealth() });

  // Fallback: Sabit kurlar döndür (network başarısız olduğunda)
  console.log('💱 FX: Using fallback rates (network unavailable)');
  return {
    USDTRY: 34.5,
    EURTRY: 37.8,
    GBPTRY: 43.2,
    provider: 'fallback',
  };
}
