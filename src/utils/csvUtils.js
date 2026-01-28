// CSV utility functions

import { parseCSV, nowTs } from './collectionHelpers';
import {
  COMICS_COLS,
  FIGURE_COLS,
  MODEL_CAR_COLS,
  FIG_HISTORY_FIELDS,
} from '../constants/csvColumns';

function normalizeHeaderKey(v) {
  return String(v || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[_-]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function buildHeaderAliasMap(type) {
  const map = new Map();
  const add = (target, aliases) => {
    for (const a of aliases) map.set(normalizeHeaderKey(a), target);
  };

  // Common
  add('id', ['id', 'uid']);
  add('createdAt', ['createdAt', 'created', 'created_at', 'timestamp', 'date']);
  add('tags', ['tags', 'tag', 'etiket', 'etiketler', 'labels']);
  add('image', ['image', 'cover', 'thumbnail', 'thumb', 'img']);
  add('images', ['images', 'photos', 'pictures', 'gallery']);
  add('info', ['info', 'description', 'desc', 'about', 'details']);
  add('notes', ['notes', 'note', 'comment', 'comments', 'memo']);
  add('rating', ['rating', 'score', 'stars']);
  add('condition', ['condition', 'state']);
  add('barcode', ['barcode', 'barCode', 'barkod', 'ean', 'ean13']);
  add('upc', ['upc', 'upca', 'upc_a']);
  add('brand', ['brand', 'manufacturer', 'maker', 'marka']);
  add('line', ['line', 'collection', 'set', 'ürünserisi', 'urunserisi']);
  add('series', ['series', 'seriesName', 'serie', 'seri']);
  add('category', ['category', 'type', 'kategori']);
  add('material', ['material', 'materyal']);
  add('color', ['color', 'colour', 'renk']);
  add('year', ['year', 'releaseYear', 'yil']);

  add('priceUSD', ['priceUSD', 'price', 'value', 'usd', 'price_usd']);
  add('purchaseUSD', ['purchaseUSD', 'buyUSD', 'costUSD', 'purchase_usd']);
  add('saleUSD', ['saleUSD', 'sellUSD', 'sale_usd']);
  add('valueTRY', ['valueTRY', 'try', 'value_try', 'price_try']);
  add('purchaseTRY', ['purchaseTRY', 'purchase_try', 'buy_try', 'cost_try']);
  add('saleTRY', ['saleTRY', 'sale_try', 'sell_try']);

  add('grade', ['grade', 'puan', 'not']);
  add('gradeStandard', ['gradeStandard', 'grading', 'gradingStandard', 'standard']);
  add('certificateNo', [
    'certificateNo',
    'cert',
    'certNo',
    'certificate',
    'sertifika',
    'sertifikaNo',
  ]);

  // Inventory / location
  add('locationShelf', ['locationShelf', 'shelf', 'raf', 'shelve', 'shelves']);
  add('locationBox', ['locationBox', 'box', 'kutu', 'storageBox']);
  add('locationFolder', ['locationFolder', 'folder', 'klasor', 'klasör', 'directory']);

  if (type === 'comics') {
    add('isbn', ['isbn', 'isbn13', 'isbn10']);
    add('title', ['title', 'comic', 'name', 'başlık', 'baslik']);
    add('seriesName', ['seriesName', 'series', 'serie', 'seri', 'series_name']);
    add('issueNumber', ['issueNumber', 'issue', 'number', 'no', 'issue_no']);
    add('author', ['author', 'writer', 'yazar']);
    add('artist', ['artist', 'penciller', 'çizer', 'cizer']);
    add('variant', ['variant', 'edition', 'versiyon']);
    add('publisher', ['publisher', 'label', 'yayıncı', 'yayinci']);
  } else if (type === 'figures') {
    add('name', ['name', 'title', 'figure', 'figür', 'figur', 'ürün', 'urun']);
  } else if (type === 'modelcars') {
    add('name', ['name', 'model', 'title', 'car', 'modelcar', 'araç', 'arac']);
  }

  return map;
}

export function parseCsvImport(text, type = 'comics') {
  const matrix = parseCSV(text || '');
  if (!matrix.length) {
    return {
      objects: [],
      report: { totalRows: 0, imported: 0, skipped: 0, unknownHeaders: [], errors: [] },
    };
  }

  const baseCols =
    type === 'comics' ? COMICS_COLS : type === 'modelcars' ? MODEL_CAR_COLS : FIGURE_COLS;
  const alias = buildHeaderAliasMap(type);

  const headerRow = (matrix[0] || []).map((h) => String(h || '').trim());
  const normalizedHeaderRow = headerRow.map(normalizeHeaderKey);

  const headerToCol = normalizedHeaderRow.map(
    (h) => alias.get(h) || baseCols.find((c) => normalizeHeaderKey(c) === h) || null
  );
  const hasAnyHeaderMatch = headerToCol.some(Boolean);
  const startRowIndex = hasAnyHeaderMatch ? 1 : 0;

  const unknownHeaders = hasAnyHeaderMatch
    ? headerRow.filter((h, idx) => headerToCol[idx] == null && h && normalizeHeaderKey(h))
    : [];

  const errors = [];
  const objects = [];

  const isValid = (obj) => {
    if (type === 'comics') return !!(obj.title?.trim() || obj.seriesName?.trim());
    if (type === 'figures') return !!obj.name?.trim();
    return !!(obj.name?.trim() || obj.brand?.trim());
  };

  for (let r = startRowIndex; r < matrix.length; r++) {
    const row = matrix[r] || [];
    const obj = {};

    if (hasAnyHeaderMatch) {
      headerToCol.forEach((k, i) => {
        if (!k) return;
        obj[k] = row[i] ?? '';
      });
    } else {
      baseCols.forEach((k, i) => (obj[k] = row[i] ?? ''));
    }

    if (typeof obj.tags === 'string' && obj.tags.length)
      obj.tags = obj.tags
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean);
    else obj.tags = [];

    if (obj.createdAt && !Number.isNaN(Number(obj.createdAt)))
      obj.createdAt = Number(obj.createdAt);
    else obj.createdAt = nowTs();

    obj.id = obj.id || obj.isbn || obj.barcode || obj.createdAt;

    if (!isValid(obj)) {
      errors.push({ row: r + 1, reason: 'missing_required_fields' });
      continue;
    }

    objects.push(obj);
  }

  return {
    objects,
    report: {
      totalRows: matrix.length - startRowIndex,
      imported: objects.length,
      skipped: matrix.length - startRowIndex - objects.length,
      unknownHeaders,
      errors,
      hasHeader: hasAnyHeaderMatch,
    },
  };
}

// Field diff helper for figure history
export function diffFields(prev = {}, next = {}, fields = FIG_HISTORY_FIELDS) {
  const changes = [];
  for (const k of fields) {
    const before = prev?.[k];
    const after = next?.[k];
    const same = JSON.stringify(before) === JSON.stringify(after);
    if (!same) changes.push({ field: k, before, after });
  }
  return changes;
}

// Convert CSV text to objects
export function csvToObjects(text, type = 'comics') {
  const matrix = parseCSV(text || '');
  if (!matrix.length) return [];
  const header = matrix[0];
  const baseCols =
    type === 'comics' ? COMICS_COLS : type === 'modelcars' ? MODEL_CAR_COLS : FIGURE_COLS;
  const cols = header.some((h) => baseCols.includes(h)) ? header : baseCols;
  const start = header === cols ? 1 : 0;
  return matrix.slice(start).map((arr) => {
    const obj = {};
    cols.forEach((k, i) => (obj[k] = arr[i] ?? ''));
    if (typeof obj.tags === 'string' && obj.tags.length)
      obj.tags = obj.tags
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean);
    else obj.tags = [];
    if (obj.createdAt && !Number.isNaN(Number(obj.createdAt)))
      obj.createdAt = Number(obj.createdAt);
    else obj.createdAt = nowTs();
    obj.id = obj.id || obj.isbn || obj.barcode || obj.createdAt;
    return obj;
  });
}

// Convert objects to CSV
export function toCSV(rows, cols) {
  const esc = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = cols.join(',');
  const lines = rows.map((r) =>
    cols
      .map((k) => {
        let val = r?.[k];
        if (Array.isArray(val)) val = val.join(';');
        return esc(val);
      })
      .join(',')
  );
  return [header, ...lines].join('\r\n');
}
