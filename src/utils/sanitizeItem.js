import { DATA_DICTIONARY } from '../constants/dataDictionary';

const PLACEHOLDER_VALUES = new Set(['-', '—', '–', 'n/a', 'na', 'none', 'null', 'undefined']);

function normalizeText(value) {
  if (value == null) return '';
  const text = String(value).trim();
  if (!text) return '';
  const lower = text.toLowerCase();
  if (PLACEHOLDER_VALUES.has(lower)) return '';
  return text;
}

function normalizeNumber(value) {
  if (value == null) return '';
  const raw = String(value).trim();
  if (!raw) return '';
  const cleaned = raw.replace(/[^0-9,.-]/g, '').replace(',', '.');
  if (!cleaned) return '';
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return '';
  return String(n);
}

function normalizeYear(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  if (!/^\d{4}$/.test(raw)) return '';
  const year = Number(raw);
  const maxYear = new Date().getFullYear() + 1;
  if (!Number.isFinite(year) || year < 1800 || year > maxYear) return '';
  return String(year);
}

function normalizeRating(value) {
  const n = Number(normalizeNumber(value));
  if (!Number.isFinite(n)) return '';
  if (n < 0 || n > 10) return '';
  return String(n);
}

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  const cleaned = tags.map((tag) => normalizeText(tag)).filter(Boolean);
  return Array.from(new Set(cleaned));
}

export function sanitizeItem(category, data, options = {}) {
  const item = data && typeof data === 'object' ? { ...data } : {};
  const partial = options.partial === true;
  const fields = DATA_DICTIONARY[category]?.fields || [];
  const hasField = (field) => Object.prototype.hasOwnProperty.call(item, field);

  fields.forEach((fieldId) => {
    if (partial && !hasField(fieldId)) return;
    const value = item[fieldId];

    if (fieldId === 'year') {
      item[fieldId] = normalizeYear(value);
      return;
    }

    if (fieldId === 'rating') {
      item[fieldId] = normalizeRating(value);
      return;
    }

    if (
      fieldId === 'priceUSD' ||
      fieldId === 'valueTRY' ||
      fieldId === 'purchaseUSD' ||
      fieldId === 'purchaseTRY' ||
      fieldId === 'saleUSD' ||
      fieldId === 'saleTRY'
    ) {
      item[fieldId] = normalizeNumber(value);
      return;
    }

    if (fieldId === 'tags') {
      item[fieldId] = normalizeTags(value);
      return;
    }

    if (typeof value === 'string' || value == null) {
      item[fieldId] = normalizeText(value);
    }
  });

  if (!partial) {
    if (category === 'comics' && !item.title && item.name) {
      item.title = item.name;
    }
    if ((category === 'figures' || category === 'modelcars') && !item.name && item.title) {
      item.name = item.title;
    }
  }

  return item;
}
