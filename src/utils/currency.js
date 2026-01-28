// src/utils/currency.js

// Currency symbols (use ASCII to avoid encoding issues)
export function ccySymbol(ccy = 'TRY') {
  const symbols = {
    TRY: 'TRY',
    USD: '$',
    EUR: 'EUR',
    GBP: 'GBP',
  };
  return symbols[ccy] || ccy;
}

// Currency formatting
export function fmtMoney(val, ccy = 'TRY') {
  try {
    const n = Number(val || 0);
    if (['USD', 'EUR', 'GBP'].includes(ccy)) {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: ccy,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(n);
    }
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: ccy,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(n);
  } catch {
    return (val || 0) + ' ' + ccy;
  }
}

// Build fx matrix (USD, EUR, GBP -> TRY)
export function buildRatesMatrix(fx) {
  const out = {
    USD: {
      TRY: fx.USDTRY || 0,
      EUR: (fx.USDTRY || 0) / (fx.EURTRY || 1),
      GBP: (fx.USDTRY || 0) / (fx.GBPTRY || 1),
      USD: 1,
    },
    EUR: {
      TRY: fx.EURTRY || 0,
      USD: (fx.EURTRY || 0) / (fx.USDTRY || 1),
      GBP: (fx.EURTRY || 0) / (fx.GBPTRY || 1),
      EUR: 1,
    },
    GBP: {
      TRY: fx.GBPTRY || 0,
      USD: (fx.GBPTRY || 0) / (fx.USDTRY || 1),
      EUR: (fx.GBPTRY || 0) / (fx.EURTRY || 1),
      GBP: 1,
    },
    TRY: {
      TRY: 1,
      USD: 1 / (fx.USDTRY || 1),
      EUR: 1 / (fx.EURTRY || 1),
      GBP: 1 / (fx.GBPTRY || 1),
    },
  };
  return out;
}

// Value helpers
export function valueInCurrency(it, ccy = 'TRY', fx) {
  const valUSD = parseFloat(it?.valueUSD) || 0;
  const valTRY = parseFloat(it?.valueTRY) || 0;
  const priceUSD = parseFloat(it?.priceUSD) || 0;

  const usdTry = fx?.USDTRY || fx?.USD?.TRY || 1;
  const eurTry = fx?.EURTRY || fx?.EUR?.TRY || usdTry / 0.9 || 1;
  const gbpTry = fx?.GBPTRY || fx?.GBP?.TRY || usdTry / 0.8 || 1;

  let base = valTRY > 0 ? valTRY : valUSD > 0 ? valUSD * usdTry : priceUSD * usdTry;

  if (ccy === 'TRY') return base;
  if (ccy === 'USD') return base / usdTry;
  if (ccy === 'EUR') return base / eurTry;
  if (ccy === 'GBP') return base / gbpTry;
  return base;
}

// Cost helpers
export function costInCurrency(it, ccy = 'TRY', fx) {
  const purUSD = parseFloat(it?.purchaseUSD) || 0;
  const purTRY = parseFloat(it?.purchaseTRY) || 0;

  const usdTry = fx?.USDTRY || fx?.USD?.TRY || 1;
  const eurTry = fx?.EURTRY || fx?.EUR?.TRY || usdTry / 0.9 || 1;
  const gbpTry = fx?.GBPTRY || fx?.GBP?.TRY || usdTry / 0.8 || 1;

  let base = purTRY > 0 ? purTRY : purUSD * usdTry;

  if (ccy === 'TRY') return base;
  if (ccy === 'USD') return base / usdTry;
  if (ccy === 'EUR') return base / eurTry;
  if (ccy === 'GBP') return base / gbpTry;
  return base;
}
