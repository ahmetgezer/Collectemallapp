/**
 * Price Tracker Utility
 * Manages price history and value tracking for collections
 */

// Price data structure: { date, price, source, currency }
export const initPriceHistory = (item) => {
  if (!item.priceHistory) {
    item.priceHistory = [];
  }
  return item;
};

/**
 * Add price record to history
 */
export const addPriceRecord = (item, price, source = 'manual', currency = 'USD') => {
  const record = {
    date: new Date().toISOString(),
    price: parseFloat(price) || 0,
    source,
    currency,
  };

  if (!item.priceHistory) item.priceHistory = [];
  item.priceHistory.push(record);

  // Keep last 52 records (1 year of weekly tracking)
  if (item.priceHistory.length > 52) {
    item.priceHistory = item.priceHistory.slice(-52);
  }

  return item;
};

/**
 * Get current market price estimate
 * For now: returns manual valueTRY, future: API integration
 */
export const getCurrentPrice = (item, fx) => {
  // Priority: valueTRY (user's estimate) > price from API > priceUSD converted
  if (item.valueTRY) return item.valueTRY;

  if (item.priceHistory && item.priceHistory.length > 0) {
    const latest = item.priceHistory[item.priceHistory.length - 1];
    if (latest.currency === 'TRY') return latest.price;
    if (latest.currency === 'USD' && fx?.USDTRY) {
      return latest.price * fx.USDTRY;
    }
  }

  if (item.priceUSD && fx?.USDTRY) {
    return item.priceUSD * fx.USDTRY;
  }

  return 0;
};

/**
 * Calculate price trend (0-100 scale where 50 = neutral)
 */
export const calculatePriceTrend = (item) => {
  if (!item.priceHistory || item.priceHistory.length < 2) return 50;

  const sorted = [...item.priceHistory].sort((a, b) => new Date(a.date) - new Date(b.date));

  const first = sorted[0].price;
  const last = sorted[sorted.length - 1].price;

  const change = ((last - first) / first) * 100;

  // Normalize to 0-100 scale (50 = no change)
  return Math.max(0, Math.min(100, 50 + change / 2));
};

/**
 * Get price direction indicator
 */
export const getPriceDirection = (item) => {
  const trend = calculatePriceTrend(item);
  if (trend > 52) return '📈'; // Up
  if (trend < 48) return '📉'; // Down
  return '➡️'; // Neutral
};

/**
 * Calculate portfolio value
 */
export const calculatePortfolioValue = (collection, fx) => {
  return collection.reduce((sum, item) => {
    const price = getCurrentPrice(item, fx);
    return sum + (price || 0);
  }, 0);
};

/**
 * Get high-value items (potential grading candidates)
 */
export const getHighValueItems = (collection, fx, threshold = 5000) => {
  return collection
    .map((item) => ({
      ...item,
      currentPrice: getCurrentPrice(item, fx),
    }))
    .filter((item) => item.currentPrice >= threshold)
    .sort((a, b) => b.currentPrice - a.currentPrice);
};

/**
 * Alert-worthy price drops (10%+ in last 30 days)
 */
export const checkPriceDrops = (item, threshold = 10) => {
  if (!item.priceHistory || item.priceHistory.length < 2) return null;

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentRecords = item.priceHistory.filter((r) => new Date(r.date) > thirtyDaysAgo);

  if (recentRecords.length < 2) return null;

  const first = recentRecords[0].price;
  const last = recentRecords[recentRecords.length - 1].price;

  const dropPercent = ((first - last) / first) * 100;

  return dropPercent >= threshold ? dropPercent : null;
};

/**
 * Format price for display
 */
export const formatPrice = (price, currency = 'TRY') => {
  if (!price) return '—';

  const symbols = {
    TRY: '₺',
    USD: '$',
    EUR: '€',
    GBP: '£',
  };

  const symbol = symbols[currency] || currency;
  const formatted = new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(price));

  return `${symbol}${formatted}`;
};

/**
 * Generate price stats for dashboard
 */
export const generatePriceStats = (collection, fx) => {
  const portfolioValue = calculatePortfolioValue(collection, fx);
  const highValueItems = getHighValueItems(collection, fx);

  const priceDrops = collection
    .map((item) => ({
      item,
      drop: checkPriceDrops(item),
    }))
    .filter(({ drop }) => drop !== null);

  return {
    portfolioValue,
    highValueItems,
    priceDrops,
    itemCount: collection.length,
    avgValue: collection.length > 0 ? portfolioValue / collection.length : 0,
  };
};
