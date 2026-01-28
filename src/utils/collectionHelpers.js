/**
 * Collection helper utilities
 */

import { costInCurrency, valueInCurrency } from './currency';

// Helper functions
export const nowTs = () => Date.now();

export const asNum = (v) => {
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : undefined;
};

export const ensureArray = (v) => (Array.isArray(v) ? v : []);

export const slug = (s = '') =>
  String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// Clean numeric
export const cleanNum = (v) => {
  if (v == null) return undefined;
  const s = String(v)
    .replace(/[^0-9.,-]/g, '')
    .replace(',', '.');
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : undefined;
};

// Generic currency conversion
export function convert(amount, from = 'USD', to = 'TRY', fxMatrix) {
  if (!Number.isFinite(Number(amount))) return 0;
  if (from === to) return Number(amount);
  const r = fxMatrix?.[from]?.[to];
  return Number(amount) * (Number(r) || 0);
}

// Sale value in target currency
export function saleInCurrency(it, to = 'TRY', fxMatrix) {
  const sUSD = cleanNum(it.saleUSD);
  const sTRY = cleanNum(it.saleTRY);
  if (typeof sUSD === 'number') return convert(sUSD, 'USD', to, fxMatrix);
  if (typeof sTRY === 'number') return convert(sTRY, 'TRY', to, fxMatrix);
  // fallback: estimate from value
  const v = valueInCurrency(it, to, fxMatrix);
  return Number.isFinite(v) ? v : 0;
}

// "If I sell" net calculation
export function computeProceeds(items = [], params, ccy, fxMatrix) {
  const feePct = Number(params?.feePct) || 0;
  const taxPct = Number(params?.taxPct) || 0;
  const ship = Number(params?.ship) || 0;
  const rows = [];
  let totals = { sale: 0, fee: 0, tax: 0, ship: 0, net: 0, cost: 0, pnl: 0 };

  for (const it of ensureArray(items)) {
    const sale = saleInCurrency(it, ccy, fxMatrix);
    const fee = sale * (feePct / 100);
    const tax = sale * (taxPct / 100);
    const shp = ship;
    const net = sale - fee - tax - shp;
    const cost = costInCurrency(it, ccy, fxMatrix);
    const pnl = net - cost;
    const row = { it, sale, fee, tax, ship: shp, net, cost, pnl };
    rows.push(row);
    totals.sale += sale;
    totals.fee += fee;
    totals.tax += tax;
    totals.ship += shp;
    totals.net += net;
    totals.cost += cost;
    totals.pnl += pnl;
  }
  return { rows, totals };
}

// Quick add parser, e.g. "Batman #423 (1988) - McFarlane [Variant]"
export function parseQuickLine(s = '') {
  const str = String(s).trim();
  if (!str) return null;

  // Geliştirilmiş regex: başlık, issue, yıl, artist, variant
  const re = /^(.*?)\s*(?:#(\d+))?\s*(?:\((\d{4})\))?\s*(?:[–-]\s*([^[]+))?\s*(?:\[([^\]]+)\])?$/;
  const m = str.match(re);
  if (!m) return { title: str };

  const title = (m[1] || '').trim();
  const issueNumber = (m[2] || '').trim();
  const year = (m[3] || '').trim();
  const artist = (m[4] || '').replace(/[–-]/g, '').trim();
  const variant = (m[5] || '').trim();

  return {
    title,
    issueNumber,
    year,
    artist,
    variant,
  };
}

// Activity log trim (add/update/restore)
export function trimActivity(arr, max = 100) {
  const a = Array.isArray(arr) ? arr : [];
  return a.slice(-max);
}

export function summarizePatch(prev = {}, patch = {}) {
  const keys = Object.keys(patch || {});
  const changes = [];
  for (const k of keys) {
    const before = prev?.[k];
    const after = patch[k];
    if (String(before ?? '') !== String(after ?? '')) {
      changes.push(`${k}: "${before ?? ''}" -> "${after ?? ''}"`);
    }
  }
  return changes.length ? changes.join(' | ') : '(değişiklik yok)';
}

// CSV parser
export function parseCSV(text) {
  const rows = [];
  let row = [],
    cur = '',
    inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i],
      next = text[i + 1];
    if (inQuotes) {
      if (ch === `"` && next === `"`) {
        cur += `"`;
        i++;
      } else if (ch === `"`) {
        inQuotes = false;
      } else cur += ch;
    } else {
      if (ch === `"`) inQuotes = true;
      else if (ch === ',') {
        row.push(cur);
        cur = '';
      } else if (ch === '\n') {
        row.push(cur);
        rows.push(row);
        row = [];
        cur = '';
      } else if (ch === '\r') continue;
      else cur += ch;
    }
  }
  row.push(cur);
  if (row.length && !(row.length === 1 && row[0] === '')) rows.push(row);
  return rows;
}

// Text normalization
export const norm = (s) =>
  String(s ?? '')
    .trim()
    .toLowerCase();

// Year parsing
export const toYear = (v) => {
  const s = String(v ?? '').trim();
  if (!s) return undefined;
  const n = parseInt(s, 10);
  return Number.isFinite(n) ? n : undefined;
};

// Heart icon helper (platform-aware)
export function heart(isFav, platform = 'web') {
  if (isFav) {
    if (platform === 'web' || platform === 'ios') return '❤️';
    if (platform === 'android') return '❤️';
    return '❤️';
  } else {
    if (platform === 'web') return '♡';
    if (platform === 'ios' || platform === 'android') return '🤍';
    return '♡';
  }
}
