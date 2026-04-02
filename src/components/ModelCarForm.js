// src/components/ModelCarForm.js
/* eslint-disable no-unused-vars */
import { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { useGallery } from '../hooks/useGallery';
import styles from '../styles';
import { pickImage } from '../utils/pickImage';
import { alertImportant } from '../utils/alertStrategy';
import { parseTags, stringifyTags } from '../utils/tags';
import { formatValidationErrorsForAlert, validateItem } from '../utils/itemValidation';
import { fetchEbayPrice } from '../services/ebayService';
import { storage } from '../utils/storage';
import BarcodeScanner from './BarcodeScanner';
import Cover from './Cover';
import CustomButton from './CustomButton';
import DraggableGalleryStrip from './DraggableGalleryStrip';
import GalleryMultiSelectModal from './GalleryMultiSelectModal';
import ImageViewer from './ImageViewer';
import SelectInput, { dismissAllSelectInputs } from './SelectInput';

// ✅ Sabit seçenekler
const CONDITIONS_TR = ['Mint', 'Near Mint', 'İyi', 'Oynanmış', 'Custom'];
const CONDITIONS_EN = ['Mint', 'Near Mint', 'Good', 'Played', 'Custom'];

const PURCHASE_TYPES_TR = ['Mağaza', 'Online', 'İkinci El', 'Takas'];
const PURCHASE_TYPES_EN = ['Store', 'Online', 'Second-hand', 'Trade'];

const CARD_STATES_TR = ['Card Mint', 'Card Hasarlı', 'Loose (Açık)'];
const CARD_STATES_EN = ['Card Mint', 'Card Damaged', 'Loose'];

// ✅ Varsayılan otomatik önerili listeler
const BRANDS = [
  'Hot Wheels',
  'Matchbox',
  'Tomica',
  'Greenlight',
  'Johnny Lightning',
  'Mini GT',
  'Majorette',
  'Maisto',
  'Jada Toys',
  'Bburago',
  'Auto World',
  'M2 Machines',
  'Racing Champions',
  'Kyosho',
];

const LINES = [
  'Mainline',
  'Car Culture',
  'Premium',
  'Super Treasure Hunt',
  'RLC',
  'Team Transport',
  'Pop Culture',
  'Collector Set',
  'Fast & Furious',
  'Entertainment',
  'Diğer',
];

const LINES_TR = [...LINES];
const LINES_EN = [...LINES.slice(0, -1), 'Other'];

const SCALES_TR = ['1:64', '1:43', '1:24', '1:18', '1:10', 'Diğer'];
const SCALES_EN = ['1:64', '1:43', '1:24', '1:18', '1:10', 'Other'];

const CATEGORIES_EN = [
  'Supercar',
  'Muscle Car',
  'JDM',
  'Classic',
  'Race / GT',
  'Movie / TV',
  'Truck / Van',
  'Off-Road',
  'Fantasy',
  'Motorsport',
  'Exotics',
];

const CATEGORIES_TR = [
  'Süper Araba',
  'Muscle Car',
  'JDM',
  'Klasik',
  'Yarış / GT',
  'Film / TV',
  'Kamyonet / Van',
  'Off-Road',
  'Fantastik',
  'Motorspor',
  'Egzotik',
];

const MATERIALS_TR = ['Diecast', 'Plastik', 'Metal + Plastik', 'Reçine'];
const MATERIALS_EN = ['Diecast', 'Plastic', 'Metal + Plastic', 'Resin'];

const LOOKUP_TIMEOUT_MS = 8000;
const BARCODE_CACHE_PREFIX = 'modelcars.barcode.lookup.v2.';
const BARCODE_CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const USER_BARCODE_LOOKUP_PREFIX = 'modelcars.barcode.user.v2.';
const CODE_CACHE_PREFIX = 'modelcars.code.lookup.v1.';
const USER_CODE_LOOKUP_PREFIX = 'modelcars.code.user.v1.';

const MODEL_CAR_BARCODE_OVERRIDES = {
  '074299057854': {
    title: 'Hot Wheels Basic Car (Assorted)',
    brand: 'Mattel / Hot Wheels',
    category: 'Model Car',
    description: 'Assortment barcode (model can vary by package/case)',
    image: '',
  },
  '0074299057854': {
    title: 'Hot Wheels Basic Car (Assorted)',
    brand: 'Mattel / Hot Wheels',
    category: 'Model Car',
    description: 'Assortment barcode (model can vary by package/case)',
    image: '',
  },
  '840456308370': {
    title: 'MINI GT 1/64 Honda Civic Type R 2024 Pace Car HRC (LHD)',
    brand: 'Mini GT',
    category: 'Model Car',
    description: 'MGT01079-L',
    image: '',
  },
  '0840456308370': {
    title: 'MINI GT 1/64 Honda Civic Type R 2024 Pace Car HRC (LHD)',
    brand: 'Mini GT',
    category: 'Model Car',
    description: 'MGT01079-L',
    image: '',
  },
  '840456308387': {
    title: 'MINI GT 1/64 Honda Civic Type R 2024 Pace Car HRC (Blister)',
    brand: 'Mini GT',
    category: 'Model Car',
    description: 'MGT01079-BL',
    image: '',
  },
  '0840456308387': {
    title: 'MINI GT 1/64 Honda Civic Type R 2024 Pace Car HRC (Blister)',
    brand: 'Mini GT',
    category: 'Model Car',
    description: 'MGT01079-BL',
    image: '',
  },
  '0194735255283': {
    title: 'Hot Wheels Track Fleet Vehicles (Assorted)',
    brand: 'Mattel / Hot Wheels',
    category: 'Model Car',
    description: 'HYT56',
    image: '',
  },
  '194735255283': {
    title: 'Hot Wheels Track Fleet Vehicles (Assorted)',
    brand: 'Mattel / Hot Wheels',
    category: 'Model Car',
    description: 'HYT56',
    image: '',
  },
  '0887961776652': {
    title: 'Matchbox Thematic Cars (Assorted)',
    brand: 'Mattel / Matchbox',
    category: 'Model Car',
    description: 'GGF12',
    image: '',
  },
  '887961776652': {
    title: 'Matchbox Thematic Cars (Assorted)',
    brand: 'Mattel / Matchbox',
    category: 'Model Car',
    description: 'GGF12',
    image: '',
  },
  '4893933021664': {
    title: 'MITICA-DIECAST Autobianchi Bianchina 4 Posti Berlina 1962 (1/18)',
    brand: 'MITICA-DIECAST / Autobianchi',
    category: 'Model Car',
    description: 'CAR193033 / 207002-D',
    image: '',
  },
};

const MODEL_CAR_CODE_OVERRIDES = {
  HYT56: {
    title: 'Hot Wheels Track Fleet Vehicles (Assorted)',
    brand: 'Mattel / Hot Wheels',
    category: 'Model Car',
    description: 'Mattel SKU: HYT56',
    image: '',
  },
  GGF12: {
    title: 'Matchbox Thematic Cars (Assorted)',
    brand: 'Mattel / Matchbox',
    category: 'Model Car',
    description: 'Mattel SKU: GGF12',
    image: '',
  },
  MGT01079L: {
    title: 'MINI GT 1/64 Honda Civic Type R 2024 Pace Car HRC (LHD)',
    brand: 'Mini GT',
    category: 'Model Car',
    description: 'MGT01079-L',
    image: '',
  },
  'MGT01079-L': {
    title: 'MINI GT 1/64 Honda Civic Type R 2024 Pace Car HRC (LHD)',
    brand: 'Mini GT',
    category: 'Model Car',
    description: 'MGT01079-L',
    image: '',
  },
  MGT01079BL: {
    title: 'MINI GT 1/64 Honda Civic Type R 2024 Pace Car HRC (Blister)',
    brand: 'Mini GT',
    category: 'Model Car',
    description: 'MGT01079-BL',
    image: '',
  },
  'MGT01079-BL': {
    title: 'MINI GT 1/64 Honda Civic Type R 2024 Pace Car HRC (Blister)',
    brand: 'Mini GT',
    category: 'Model Car',
    description: 'MGT01079-BL',
    image: '',
  },
};

const MODEL_CAR_PREFIX_SEEDS = [
  {
    prefix: '074299',
    brand: 'Mattel / Hot Wheels',
    title: 'Hot Wheels Model Car (Assorted)',
    keywords: ['hot wheels', 'mattel'],
  },
  {
    prefix: '840456',
    brand: 'Mini GT',
    title: 'MINI GT Model Car (Assorted)',
    keywords: ['mini gt', 'tsm model'],
  },
  {
    prefix: '019473',
    brand: 'Mattel / Hot Wheels',
    title: 'Hot Wheels Model Car (Assorted)',
    keywords: ['hot wheels', 'mattel'],
  },
  {
    prefix: '194735',
    brand: 'Mattel / Hot Wheels',
    title: 'Hot Wheels Model Car (Assorted)',
    keywords: ['hot wheels', 'mattel'],
  },
  {
    prefix: '088796',
    brand: 'Mattel / Matchbox',
    title: 'Matchbox Model Car (Assorted)',
    keywords: ['matchbox', 'mattel'],
  },
  {
    prefix: '887961',
    brand: 'Mattel / Matchbox',
    title: 'Matchbox Model Car (Assorted)',
    keywords: ['matchbox', 'mattel'],
  },
  {
    prefix: '4904810',
    brand: 'Tomica',
    title: 'Tomica Model Car (Assorted)',
    keywords: ['tomica', 'takara'],
  },
  {
    prefix: '346745',
    brand: 'Majorette',
    title: 'Majorette Model Car (Assorted)',
    keywords: ['majorette'],
  },
  {
    prefix: '090159',
    brand: 'Maisto',
    title: 'Maisto Model Car (Assorted)',
    keywords: ['maisto'],
  },
  {
    prefix: '810087',
    brand: 'GreenLight',
    title: 'GreenLight Model Car (Assorted)',
    keywords: ['greenlight'],
  },
  {
    prefix: '801310',
    brand: 'Jada Toys',
    title: 'Jada Toys Model Car (Assorted)',
    keywords: ['jada'],
  },
  {
    prefix: '4893993',
    brand: 'Bburago',
    title: 'Bburago Model Car (Assorted)',
    keywords: ['bburago'],
  },
  {
    prefix: '489393',
    brand: 'MITICA-DIECAST',
    title: 'MITICA-DIECAST Model Car',
    keywords: ['mitica', 'diecast'],
  },
];

function normalizeBarcodeDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

function getBarcodeVariants(value) {
  const digits = normalizeBarcodeDigits(value);
  if (!digits) return [];

  const variants = new Set([digits]);
  if (digits.length === 12) variants.add(`0${digits}`);
  if (digits.length === 13 && digits.startsWith('0')) variants.add(digits.slice(1));
  if (digits.length === 14 && digits.startsWith('0')) variants.add(digits.slice(1));
  if (digits.length === 14 && digits.startsWith('00')) variants.add(digits.slice(2));
  return Array.from(variants);
}

function normalizeModelCode(value) {
  return String(value || '')
    .toUpperCase()
    .trim()
    .replace(/\s+/g, '')
    .replace(/[^A-Z0-9-]/g, '');
}

function getModelCodeVariants(value) {
  const norm = normalizeModelCode(value);
  if (!norm) return [];
  const variants = new Set([norm, norm.replace(/-/g, '')]);
  return Array.from(variants).filter((v) => v && v.length >= 4);
}

function isLikelyBarcodeQuery(value) {
  const raw = String(value || '').trim();
  if (!raw) return false;
  if (!/^[\d\s-]+$/.test(raw)) return false;
  const digits = normalizeBarcodeDigits(raw);
  return digits.length >= 8 && digits.length <= 14;
}

function findModelCarPrefixSeed(code) {
  const digits = normalizeBarcodeDigits(code);
  if (!digits) return null;
  return MODEL_CAR_PREFIX_SEEDS.find((seed) => digits.startsWith(seed.prefix)) || null;
}

function hasLookupData(item) {
  if (!item || typeof item !== 'object') return false;
  return Boolean(item.title || item.brand || item.image);
}

function normalizeLookupItem(item) {
  if (!item || typeof item !== 'object') return null;
  return {
    title: String(item.title || item.name || '').trim(),
    brand: String(item.brand || item.manufacturer || '').trim(),
    category: String(item.category || '').trim(),
    description: String(item.description || '').trim(),
    image: String(item.image || item.imageUrl || item.thumbnail || item.thumb || '').trim(),
  };
}

function inferBrandByPrefix(code) {
  const digits = normalizeBarcodeDigits(code);
  if (!digits) return '';

  const seed = findModelCarPrefixSeed(digits);
  if (seed?.brand) return seed.brand;
  return '';
}

function inferBrandByModelCode(code) {
  const normalized = normalizeModelCode(code);
  if (!normalized) return '';

  if (/^MGT/.test(normalized)) return 'Mini GT';
  if (/^(HY|HK|HR|HT|HN|JB|JBM|HKG|HRT|HRY|HXD|HXF|HYP|HWT)/.test(normalized)) {
    return 'Mattel / Hot Wheels';
  }
  if (/^(GGF|MBX|LMM|C18|HWY|HVL)/.test(normalized)) return 'Mattel / Matchbox';
  return '';
}

function isAssortmentLikeBarcode(code) {
  const digits = normalizeBarcodeDigits(code);
  if (!digits) return false;
  return (
    digits.startsWith('074299') ||
    digits.startsWith('019473') ||
    digits.startsWith('194735') ||
    digits.startsWith('088796') ||
    digits.startsWith('887961')
  );
}

function hasAssortmentText(item) {
  const text = `${String(item?.title || '')} ${String(item?.description || '')}`.toLowerCase();
  return /assort|styles?\s+may\s+vary|basic\s+car|thematic|track\s+fleet/.test(text);
}

function shouldUseManualForAmbiguousBarcode({ query, source, item }) {
  if (!isLikelyBarcodeQuery(query)) return false;
  if (!['upcitemdb', 'ebay', 'override'].includes(String(source || ''))) return false;
  if (!isAssortmentLikeBarcode(query)) return false;

  // Hot Wheels/Matchbox assortment barcodes often point to multiple models.
  // For these, prefer manual/SKU input instead of auto-filling a potentially wrong model.
  return hasAssortmentText(item) || source !== 'override';
}

function guessModelCarByPrefix(code) {
  const digits = normalizeBarcodeDigits(code);
  if (!digits) return null;

  const seed = findModelCarPrefixSeed(digits);
  const brand = seed?.brand || inferBrandByPrefix(digits);
  if (!brand && (digits.length < 8 || digits.length > 14)) return null;

  return normalizeLookupItem({
    title: seed?.title || (brand ? `${brand} Model Car (Assorted)` : 'Model Car'),
    brand: brand || '',
    category: 'Model Car',
    description: `Barcode: ${digits} (quick match, verify exact model)`,
    image: '',
  });
}

function scoreEbayCandidate(item, { variants = [], brandHint = '', seed = null }) {
  const title = String(item?.title?.[0] || '').trim();
  if (!title) return Number.NEGATIVE_INFINITY;

  const titleLower = title.toLowerCase();
  const titleDigits = titleLower.replace(/\D/g, '');
  let score = 0;

  for (const variant of variants) {
    if (!variant) continue;
    if (titleLower.includes(variant)) score += 120;
    if (titleDigits.includes(variant)) score += 80;
  }

  const modelKeywords = [
    'model car',
    'diecast',
    '1/64',
    '1:64',
    '1/43',
    '1:43',
    '1/18',
    '1:18',
    'hot wheels',
    'matchbox',
    'mini gt',
    'tomica',
    'majorette',
    'maisto',
    'jada',
    'greenlight',
    'bburago',
    'mitica',
  ];
  if (modelKeywords.some((k) => titleLower.includes(k))) score += 22;

  const brandTokens = String(brandHint || '')
    .toLowerCase()
    .split(/[^\w]+/)
    .filter((v) => v && v.length > 2);
  if (brandTokens.some((token) => titleLower.includes(token))) score += 35;

  const seedKeywords = Array.isArray(seed?.keywords)
    ? seed.keywords.map((v) => String(v).toLowerCase())
    : [];
  if (seedKeywords.some((k) => titleLower.includes(k))) score += 25;

  if (/(lot|bundle|set of|parts|broken|damaged|empty box)/i.test(titleLower)) score -= 25;
  if (/(manual|instruction|sticker|decal)/i.test(titleLower)) score -= 18;

  return score;
}

async function fetchJsonWithTimeout(url, options = {}) {
  const withMeta = options?.withMeta === true;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = setTimeout(() => controller?.abort(), LOOKUP_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller?.signal,
    });

    let json = null;
    try {
      json = await response.json();
    } catch (_) {
      json = null;
    }

    if (withMeta) return { ok: response.ok, status: response.status, json };
    if (!response.ok) return null;
    return json;
  } catch (_) {
    return withMeta ? { ok: false, status: 0, json: null } : null;
  } finally {
    clearTimeout(timer);
  }
}

async function lookupFromUpcItemDb(code) {
  const lookupUrl = `https://api.upcitemdb.com/prod/trial/lookup?upc=${encodeURIComponent(code)}`;
  const lookupRes = await fetchJsonWithTimeout(lookupUrl, { withMeta: true });
  const lookupJson = lookupRes?.json;
  const firstLookup = Array.isArray(lookupJson?.items) ? lookupJson.items[0] : null;
  if (firstLookup) {
    return {
      item: normalizeLookupItem({
        title: firstLookup.title,
        brand: firstLookup.brand,
        category: firstLookup.category,
        description: firstLookup.description,
        image:
          firstLookup.images?.[0] ||
          firstLookup.image ||
          firstLookup.imageUrl ||
          firstLookup.thumbnail ||
          firstLookup.thumb,
      }),
      rateLimited: false,
    };
  }

  const searchUrl = `https://api.upcitemdb.com/prod/trial/search?s=${encodeURIComponent(code)}`;
  const searchRes = await fetchJsonWithTimeout(searchUrl, { withMeta: true });
  const searchJson = searchRes?.json;
  const firstSearch = Array.isArray(searchJson?.items) ? searchJson.items[0] : null;
  if (firstSearch) {
    return {
      item: normalizeLookupItem({
        title: firstSearch.title,
        brand: firstSearch.brand,
        category: firstSearch.category,
        description: firstSearch.description,
        image:
          firstSearch.images?.[0] ||
          firstSearch.image ||
          firstSearch.imageUrl ||
          firstSearch.thumbnail ||
          firstSearch.thumb,
      }),
      rateLimited: false,
    };
  }

  const rateLimited = lookupRes?.status === 429 || searchRes?.status === 429;
  return { item: null, rateLimited };
}

async function lookupFromEbay(code) {
  const brandHint = inferBrandByPrefix(code);
  const seed = findModelCarPrefixSeed(code);
  const queryPool = [];
  const pushQuery = (value) => {
    const q = String(value || '').trim();
    if (!q) return;
    if (!queryPool.includes(q)) queryPool.push(q);
  };

  const variants = getBarcodeVariants(code);
  const digits = normalizeBarcodeDigits(code);

  for (const v of variants) {
    pushQuery(v);
    pushQuery(`EAN ${v}`);
    pushQuery(`UPC ${v}`);
    pushQuery(`GTIN ${v}`);
    pushQuery(`${v} model car`);
    pushQuery(`${v} diecast`);
  }

  if (brandHint) {
    pushQuery(`${digits} ${brandHint}`);
    pushQuery(`${brandHint} ${digits}`);
    pushQuery(`${brandHint} ${digits} 1/64`);
    pushQuery(`${brandHint} ${digits} 1/18`);
  }
  if (seed?.keywords?.length) {
    for (const keyword of seed.keywords) {
      pushQuery(`${keyword} ${digits}`);
    }
  }

  let rateLimited = false;
  let best = null;
  const searchQueries = queryPool.slice(0, 10);
  try {
    for (const query of searchQueries) {
      const result = await fetchEbayPrice(query, { ttlMs: 7 * 24 * 60 * 60 * 1000 });
      if (result?.rateLimited) rateLimited = true;
      const items = Array.isArray(result?.items) ? result.items : [];
      if (!items.length) continue;

      for (const candidate of items) {
        const score = scoreEbayCandidate(candidate, { variants, brandHint, seed });
        if (!best || score > best.score) {
          best = { score, query, item: candidate };
        }
      }

      if (best && best.score >= 150) break;
    }

    if (best?.item && best.score >= 10) {
      return {
        item: normalizeLookupItem({
          title: best.item?.title?.[0],
          category: best.item?.primaryCategory?.[0]?.categoryName?.[0] || 'Model Car',
          image: best.item?.galleryURL?.[0],
          description: `source: ebay / query: ${best.query}`,
          brand: brandHint || seed?.brand || '',
        }),
        rateLimited,
      };
    }

    return { item: null, rateLimited };
  } catch (_) {
    return { item: null, rateLimited };
  }
}

async function lookupFromEbayByModelCode(codeValue) {
  const variants = getModelCodeVariants(codeValue);
  if (!variants.length) return { item: null, rateLimited: false };

  const primary = variants[0];
  const brandHint = inferBrandByModelCode(primary);
  const queryPool = [];
  const pushQuery = (value) => {
    const q = String(value || '').trim();
    if (!q) return;
    if (!queryPool.includes(q)) queryPool.push(q);
  };

  for (const v of variants) {
    pushQuery(v);
    pushQuery(`${v} model car`);
    pushQuery(`${v} diecast`);
    pushQuery(`${v} hot wheels`);
    pushQuery(`${v} matchbox`);
    pushQuery(`${v} mini gt`);
  }
  if (brandHint) {
    pushQuery(`${primary} ${brandHint}`);
    pushQuery(`${brandHint} ${primary} 1/64`);
  }

  let rateLimited = false;
  let best = null;
  const searchQueries = queryPool.slice(0, 10);
  try {
    for (const query of searchQueries) {
      const result = await fetchEbayPrice(query, { ttlMs: 7 * 24 * 60 * 60 * 1000 });
      if (result?.rateLimited) rateLimited = true;
      const items = Array.isArray(result?.items) ? result.items : [];
      if (!items.length) continue;

      for (const candidate of items) {
        const score = scoreEbayCandidate(candidate, { variants, brandHint, seed: null });
        if (!best || score > best.score) {
          best = { score, query, item: candidate };
        }
      }

      if (best && best.score >= 150) break;
    }

    if (best?.item && best.score >= 10) {
      return {
        item: normalizeLookupItem({
          title: best.item?.title?.[0],
          category: best.item?.primaryCategory?.[0]?.categoryName?.[0] || 'Model Car',
          image: best.item?.galleryURL?.[0],
          description: `source: ebay / code query: ${best.query}`,
          brand: brandHint || '',
        }),
        rateLimited,
      };
    }

    return { item: null, rateLimited };
  } catch (_) {
    return { item: null, rateLimited };
  }
}

export default function ModelCarForm({ initial, onSave, onCancel, usdRate, theme }) {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language?.startsWith('en');

  const CONDITIONS = isEn ? CONDITIONS_EN : CONDITIONS_TR;
  const PURCHASE_TYPES = isEn ? PURCHASE_TYPES_EN : PURCHASE_TYPES_TR;
  const CARD_STATES = isEn ? CARD_STATES_EN : CARD_STATES_TR;
  const LINES_OPT = isEn ? LINES_EN : LINES_TR;
  const SCALES = isEn ? SCALES_EN : SCALES_TR;
  const CATEGORIES = isEn ? CATEGORIES_EN : CATEGORIES_TR;
  const MATERIALS = isEn ? MATERIALS_EN : MATERIALS_TR;

  const empty = {
    id: '',
    name: '',
    brand: '',
    line: '',
    series: '',
    scale: '',
    category: '',
    material: '',
    color: '',
    year: '',
    image: '',
    info: '',
    notes: '',
    rating: '',
    condition: '',
    cardState: '',
    purchaseType: '',
    priceUSD: '',
    valueTRY: '',
    purchaseUSD: '',
    purchaseTRY: '',
    saleUSD: '',
    saleTRY: '',
    barcode: '',
    locationShelf: '',
    locationBox: '',
    locationFolder: '',
    grade: '',
    gradeStandard: 'PSA',
    certificateNo: '',
    tags: [],
  };

  const [f, setF] = useState(() => ({
    ...empty,
    ...(initial || {}),
    images: initial?.images || (initial?.image ? [initial.image] : []),
  }));
  const [scannerVisible, setScannerVisible] = useState(false);
  const {
    images,
    cover,
    addImage,
    addImages,
    removeImage,
    setCoverImage,
    openViewer,
    closeViewer,
    viewerIndex,
    reorderImages,
  } = useGallery(initial?.images || (initial?.image ? [initial.image] : []), 10);
  const [multiSelectModal, setMultiSelectModal] = useState({
    visible: false,
    images: [],
    selected: new Set(),
  });
  const nameInputRef = useRef(null);

  const ch = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const labelStyle = [styles.label, { color: theme.text }];

  const normalizeImageUrl = (value) => {
    if (!value) return '';
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('http://')) return `https://${trimmed.slice(7)}`;
      return trimmed;
    }
    if (typeof value === 'object') {
      const candidate =
        value.url || value.image || value.imageUrl || value.thumbnail || value.thumb || '';
      return normalizeImageUrl(candidate);
    }
    return '';
  };

  const tagsText = Array.isArray(f.tags) ? stringifyTags(f.tags) : '';

  const applyTagsText = (text) => {
    ch('tags', parseTags(text));
  };

  const focusManualEntry = () => {
    setTimeout(() => {
      nameInputRef.current?.focus?.();
    }, 80);
  };

  useEffect(() => {
    if (f.priceUSD && usdRate) {
      ch('valueTRY', (parseFloat(f.priceUSD || '0') * usdRate).toFixed(2));
    }
    if (f.purchaseUSD && usdRate) {
      ch('purchaseTRY', (parseFloat(f.purchaseUSD || '0') * usdRate).toFixed(2));
    }
    if (f.saleUSD && usdRate) {
      ch('saleTRY', (parseFloat(f.saleUSD || '0') * usdRate).toFixed(2));
    }
  }, [f.priceUSD, f.purchaseUSD, f.saleUSD, usdRate]);

  const resolveBarcodeProduct = async (barcodeValue) => {
    const variants = getBarcodeVariants(barcodeValue);
    if (!variants.length) return { item: null, reason: 'missing' };

    for (const code of variants) {
      const userHit = normalizeLookupItem(
        await storage.get(`${USER_BARCODE_LOOKUP_PREFIX}${code}`, null)
      );
      if (hasLookupData(userHit)) return { item: userHit, source: 'user_map' };
    }

    for (const code of variants) {
      const overrideHit = normalizeLookupItem(MODEL_CAR_BARCODE_OVERRIDES[code]);
      if (hasLookupData(overrideHit)) return { item: overrideHit, source: 'override' };
    }

    for (const code of variants) {
      const cacheKey = `${BARCODE_CACHE_PREFIX}${code}`;
      const cached = await storage.get(cacheKey, null);
      const ts = Number(cached?.ts || 0);
      const isFresh = ts > 0 && Date.now() - ts <= BARCODE_CACHE_TTL_MS;
      const cachedItem = normalizeLookupItem(cached?.item);
      if (isFresh && hasLookupData(cachedItem)) {
        return { item: cachedItem, source: 'cache' };
      }
    }

    let upcRateLimited = false;
    for (const code of variants) {
      const upcResult = await lookupFromUpcItemDb(code);
      if (upcResult?.rateLimited) upcRateLimited = true;
      const upcItem = normalizeLookupItem(upcResult?.item);
      if (hasLookupData(upcItem)) {
        await storage.set(`${BARCODE_CACHE_PREFIX}${code}`, { ts: Date.now(), item: upcItem });
        return { item: upcItem, source: 'upcitemdb' };
      }
    }

    let ebayRateLimited = false;
    for (const code of variants) {
      const ebayResult = await lookupFromEbay(code);
      if (ebayResult?.rateLimited) ebayRateLimited = true;
      const ebayItem = normalizeLookupItem(ebayResult?.item);
      if (hasLookupData(ebayItem)) {
        await storage.set(`${BARCODE_CACHE_PREFIX}${code}`, { ts: Date.now(), item: ebayItem });
        return { item: ebayItem, source: 'ebay' };
      }
    }

    for (const code of variants) {
      const guessed = guessModelCarByPrefix(code);
      if (hasLookupData(guessed)) return { item: guessed, source: 'prefix_guess' };
    }

    if (upcRateLimited || ebayRateLimited) return { item: null, reason: 'rate_limited' };
    return { item: null, reason: 'not_found' };
  };

  const resolveModelCodeProduct = async (codeValue) => {
    const variants = getModelCodeVariants(codeValue);
    if (!variants.length) return { item: null, reason: 'missing' };

    for (const code of variants) {
      const userHit = normalizeLookupItem(await storage.get(`${USER_CODE_LOOKUP_PREFIX}${code}`, null));
      if (hasLookupData(userHit)) return { item: userHit, source: 'user_code_map' };
    }

    for (const code of variants) {
      const overrideHit = normalizeLookupItem(MODEL_CAR_CODE_OVERRIDES[code]);
      if (hasLookupData(overrideHit)) return { item: overrideHit, source: 'code_override' };
    }

    for (const code of variants) {
      const cacheKey = `${CODE_CACHE_PREFIX}${code}`;
      const cached = await storage.get(cacheKey, null);
      const ts = Number(cached?.ts || 0);
      const isFresh = ts > 0 && Date.now() - ts <= BARCODE_CACHE_TTL_MS;
      const cachedItem = normalizeLookupItem(cached?.item);
      if (isFresh && hasLookupData(cachedItem)) {
        return { item: cachedItem, source: 'code_cache' };
      }
    }

    let codeRateLimited = false;
    for (const code of variants) {
      const ebayResult = await lookupFromEbayByModelCode(code);
      if (ebayResult?.rateLimited) codeRateLimited = true;
      const ebayItem = normalizeLookupItem(ebayResult?.item);
      if (hasLookupData(ebayItem)) {
        await storage.set(`${CODE_CACHE_PREFIX}${code}`, { ts: Date.now(), item: ebayItem });
        return { item: ebayItem, source: 'ebay_code' };
      }
    }

    if (codeRateLimited) return { item: null, reason: 'rate_limited' };
    return { item: null, reason: 'not_found' };
  };

  const save = async () => {
    const { valid, errors } = validateItem('modelcars', f, t);
    if (!valid) {
      const msg = formatValidationErrorsForAlert(errors, t);
      alertImportant(msg.title, msg.body);
      return;
    }

    const item = {
      ...f,
      tags: Array.isArray(f.tags)
        ? f.tags
        : typeof f.tags === 'string'
          ? f.tags
              .split(/[;,]/)
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
      id: f.id || Date.now().toString(),
    };

    const userLookupItem = normalizeLookupItem({
      title: item.name,
      brand: item.brand,
      category: item.category || 'Model Car',
      description: item.info,
      image: item.image,
    });
    if (hasLookupData(userLookupItem)) {
      const variants = getBarcodeVariants(item.barcode);
      for (const code of variants) {
        // Learn from manual entries so next lookup of the same barcode auto-fills.
        try {
          await storage.set(`${USER_BARCODE_LOOKUP_PREFIX}${code}`, userLookupItem);
        } catch (_) {}
      }

      const manualCodeInput = String(item.barcode || '').trim();
      const codeVariants = !isLikelyBarcodeQuery(manualCodeInput)
        ? getModelCodeVariants(manualCodeInput)
        : [];
      for (const code of codeVariants) {
        try {
          await storage.set(`${USER_CODE_LOOKUP_PREFIX}${code}`, userLookupItem);
        } catch (_) {}
      }
    }

    onSave?.(item);
  };

  const handleSearch = async (searchValue) => {
    const incoming =
      typeof searchValue === 'string' || typeof searchValue === 'number'
        ? String(searchValue)
        : f.barcode || '';
    const query = incoming.trim();
    if (!query) {
      alertImportant(t('modelCarForm.barcode.missingTitle'), t('modelCarForm.barcode.missingBody'));
      return;
    }
    try {
      const useBarcodeFlow = isLikelyBarcodeQuery(query);
      const normalizedBarcode = normalizeBarcodeDigits(query);
      const normalizedCode = normalizeModelCode(query);
      const found = useBarcodeFlow
        ? await resolveBarcodeProduct(normalizedBarcode)
        : await resolveModelCodeProduct(normalizedCode);
      const item = found?.item;
      if (!item) {
        if (found?.reason === 'rate_limited') {
          alertImportant(
            t('modelCarForm.barcode.noResultTitle'),
            t('modelCarForm.barcode.rateLimitedBody')
          );
          focusManualEntry();
          return;
        }
        alertImportant(
          t('modelCarForm.barcode.noResultTitle'),
          t('modelCarForm.barcode.noResultManualBody')
        );
        focusManualEntry();
        return;
      }

      if (found?.source === 'prefix_guess') {
        // Prefix match is only a weak hint (brand-level), not a confirmed product.
        setF((prev) => ({
          ...prev,
          brand: prev.brand || item.brand || prev.brand,
          category: prev.category || item.category || prev.category,
        }));
        alertImportant(
          t('modelCarForm.barcode.noResultTitle'),
          t('modelCarForm.barcode.noResultManualBody')
        );
        focusManualEntry();
        return;
      }

      if (
        useBarcodeFlow &&
        shouldUseManualForAmbiguousBarcode({
          query: normalizedBarcode,
          source: found?.source,
          item,
        })
      ) {
        setF((prev) => ({
          ...prev,
          barcode: normalizedBarcode || prev.barcode,
          brand: item.brand || inferBrandByPrefix(normalizedBarcode) || prev.brand,
          category: item.category || prev.category || 'Model Car',
          info: item.description || prev.info,
        }));
        alertImportant(
          t('modelCarForm.barcode.assortmentTitle'),
          t('modelCarForm.barcode.assortmentBody')
        );
        focusManualEntry();
        return;
      }

      const imageUrl = normalizeImageUrl(
        item.images?.[0] || item.image || item.imageUrl || item.thumbnail || item.thumb
      );
      setF((prev) => ({
        ...prev,
        barcode: useBarcodeFlow ? normalizedBarcode || prev.barcode : normalizedCode || prev.barcode,
        name: item.title || prev.name,
        brand: item.brand || prev.brand,
        category: item.category || prev.category,
        info: item.description || prev.info,
        image: imageUrl || prev.image,
      }));
      if (imageUrl) {
        setCoverImage(imageUrl);
      }
      alertImportant(
        t('modelCarForm.barcode.successTitle'),
        t('modelCarForm.barcode.successBody', { title: item.title || t('common.item') })
      );
    } catch (err) {
      console.error('Barkod arama hatası:', err);
      alertImportant(t('error.title'), t('modelCarForm.barcode.errorBody'));
    }
  };

  useEffect(() => {
    setF((prev) => ({ ...prev, images, image: cover || prev.image }));
  }, [images, cover]);

  useEffect(() => {
    if (f.image && f.image !== cover) {
      setCoverImage(f.image);
    }
  }, []);

  return (
    <TouchableWithoutFeedback
      onPress={() => {
        Keyboard.dismiss();
        dismissAllSelectInputs();
      }}
      accessible={false}
    >
      <View style={{ flex: 1 }}>
        <ScrollView
          style={{ flex: 1, padding: 16 }}
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            {initial ? t('modelCarForm.title.edit') : t('modelCarForm.title.new')}
          </Text>

          <View style={{ alignItems: 'center', marginBottom: 12 }}>
            <View style={{ width: 200 }}>
              <Cover uri={f.image} title={f.name} theme={theme} ratio={2 / 3} />
            </View>
          </View>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              gap: 8,
              marginBottom: 16,
            }}
          >
            <CustomButton
              title={t('modelCarForm.actions.gallery')}
              icon="image"
              onPress={async () => {
                try {
                  // eslint-disable-next-line global-require
                  const ImagePickerLib = require('expo-image-picker');
                  const perm = await ImagePickerLib.requestMediaLibraryPermissionsAsync();
                  if (!perm.granted) {
                    alertImportant(
                      t('modelCarForm.gallery.permissionTitle'),
                      t('modelCarForm.gallery.permissionBody')
                    );
                    return;
                  }
                  const result = await ImagePickerLib.launchImageLibraryAsync({
                    mediaTypes: ImagePickerLib.MediaTypeOptions.Images,
                    allowsMultipleSelection: true,
                    quality: 0.7,
                    selectionLimit: 20,
                  });
                  if (result?.canceled) return;
                  if (result?.assets?.length > 0) {
                    setMultiSelectModal({
                      visible: true,
                      images: result.assets.map((a) => a.uri),
                      selected: new Set(result.assets.map((_, i) => i)),
                    });
                  }
                } catch (e) {
                  const uri = await pickImage('gallery');
                  if (uri) await addImage(uri);
                }
              }}
              theme={theme}
            />

            <CustomButton
              title={t('modelCarForm.actions.camera')}
              icon="camera"
              onPress={async () => {
                const uri = await pickImage('camera');
                if (uri) {
                  await addImage(uri);
                }
              }}
              theme={theme}
            />

            <CustomButton
              title={t('modelCarForm.actions.scanBarcode')}
              icon="search"
              onPress={() => setScannerVisible(true)}
              theme={theme}
            />
          </View>

          <Text style={labelStyle}>{t('modelCarForm.fields.barcode')}</Text>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <TextInput
              value={f.barcode}
              onChangeText={(t) => ch('barcode', t)}
              placeholder={t('modelCarForm.placeholders.barcode')}
              placeholderTextColor={theme.sub}
              keyboardType="default"
              autoCapitalize="none"
              style={[
                styles.input,
                {
                  flex: 1,
                  color: theme.text,
                  backgroundColor: theme.card,
                  borderColor: theme.line,
                },
              ]}
            />
            <CustomButton
              title={t('common.search')}
              onPress={() => handleSearch(f.barcode)}
              theme={theme}
            />
          </View>
          <Text style={{ color: theme.sub, fontSize: 12, marginTop: 4, marginBottom: 8 }}>
            {t('modelCarForm.lookupHelp')}
          </Text>

          <Modal visible={scannerVisible} animationType="slide">
            <BarcodeScanner
              onScanned={(data) => {
                ch('barcode', data);
                setScannerVisible(false);
                setTimeout(() => {
                  handleSearch(data);
                }, 120);
              }}
              onClose={() => setScannerVisible(false)}
            />
          </Modal>

          <GalleryMultiSelectModal
            theme={theme}
            visible={multiSelectModal.visible}
            images={multiSelectModal.images}
            selected={multiSelectModal.selected}
            onToggle={(idx) => {
              setMultiSelectModal((prev) => {
                const s = new Set(prev.selected);
                if (s.has(idx)) s.delete(idx);
                else s.add(idx);
                return { ...prev, selected: s };
              });
            }}
            onSelectAll={() =>
              setMultiSelectModal((prev) => ({
                ...prev,
                selected: new Set(prev.images.map((_, i) => i)),
              }))
            }
            onClear={() => setMultiSelectModal((prev) => ({ ...prev, selected: new Set() }))}
            onAdd={async () => {
              const selectedUris = multiSelectModal.images.filter((_, i) =>
                multiSelectModal.selected.has(i)
              );
              await addImages(selectedUris);
              setMultiSelectModal({ visible: false, images: [], selected: new Set() });
            }}
            onClose={() => setMultiSelectModal({ visible: false, images: [], selected: new Set() })}
          />

          {Array.isArray(images) && images.length > 0 && (
            <DraggableGalleryStrip
              images={images}
              cover={cover}
              onReorder={(from, to) => reorderImages(from, to)}
              onSetCover={(uri) => setCoverImage(uri)}
              onRemove={(i) => removeImage(i)}
              onOpenViewer={(i) => openViewer(i)}
              theme={theme}
            />
          )}

          <ImageViewer
            images={images}
            index={viewerIndex}
            onClose={closeViewer}
            onPrev={() => viewerIndex > 0 && openViewer(viewerIndex - 1)}
            onNext={() => viewerIndex < images.length - 1 && openViewer(viewerIndex + 1)}
            theme={theme}
          />

          <Text style={labelStyle}>{t('modelCarForm.fields.name')}</Text>
          <TextInput
            ref={nameInputRef}
            value={f.name}
            onChangeText={(t) => ch('name', t)}
            placeholder={t('modelCarForm.placeholders.name')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
              },
            ]}
          />

          <Text style={labelStyle}>{t('modelCarForm.fields.year')}</Text>
          <TextInput
            value={f.year}
            onChangeText={(t) => ch('year', t)}
            placeholder={t('modelCarForm.placeholders.year')}
            placeholderTextColor={theme.sub}
            keyboardType="numeric"
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
              },
            ]}
          />

          <SelectInput
            label={t('modelCarForm.fields.brand')}
            value={f.brand}
            onChange={(v) => ch('brand', v)}
            options={BRANDS}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="modelcar_brands"
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('modelCarForm.fields.line')}
            value={f.line}
            onChange={(v) => ch('line', v)}
            options={LINES_OPT}
            placeholder={t('common.selectOrType')}
            storageKey="modelcar_lines"
            allowCustom
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <Text style={labelStyle}>{t('modelCarForm.fields.series')}</Text>
          <TextInput
            value={f.series}
            onChangeText={(t) => ch('series', t)}
            placeholder={t('modelCarForm.placeholders.series')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
              },
            ]}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('modelCarForm.fields.scale')}
            value={f.scale}
            onChange={(v) => ch('scale', v)}
            options={SCALES}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="modelcar_scales"
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('modelCarForm.fields.category')}
            value={f.category}
            onChange={(v) => ch('category', v)}
            options={CATEGORIES}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="modelcar_categories"
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('modelCarForm.fields.material')}
            value={f.material}
            onChange={(v) => ch('material', v)}
            options={MATERIALS}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="modelcar_materials"
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <Text style={labelStyle}>{t('modelCarForm.fields.color')}</Text>
          <TextInput
            value={f.color}
            onChangeText={(t) => ch('color', t)}
            placeholder={t('modelCarForm.placeholders.color')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
              },
            ]}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('modelCarForm.fields.condition')}
            value={f.condition}
            onChange={(v) => ch('condition', v)}
            options={CONDITIONS}
            placeholder={t('common.select')}
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('modelCarForm.fields.cardState')}
            value={f.cardState}
            onChange={(v) => ch('cardState', v)}
            options={CARD_STATES}
            placeholder={t('common.select')}
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('modelCarForm.fields.purchaseType')}
            value={f.purchaseType}
            onChange={(v) => ch('purchaseType', v)}
            options={PURCHASE_TYPES}
            placeholder={t('common.select')}
            theme={theme}
          />

          <View style={{ height: 10 }} />

          {/* Konum */}
          <SelectInput
            label={t('inventory.fields.shelf')}
            value={f.locationShelf}
            onChange={(v) => ch('locationShelf', v)}
            options={[]}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="inventory.shelves"
            theme={theme}
          />
          <SelectInput
            label={t('inventory.fields.box')}
            value={f.locationBox}
            onChange={(v) => ch('locationBox', v)}
            options={[]}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="inventory.boxes"
            theme={theme}
          />
          <SelectInput
            label={t('inventory.fields.folder')}
            value={f.locationFolder}
            onChange={(v) => ch('locationFolder', v)}
            options={[]}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="inventory.folders"
            theme={theme}
          />

          <Text style={labelStyle}>{t('modelCarForm.fields.notes')}</Text>
          <TextInput
            value={f.notes}
            onChangeText={(t) => ch('notes', t)}
            placeholder={t('modelCarForm.placeholders.notes')}
            placeholderTextColor={theme.sub}
            multiline
            style={[
              styles.textarea,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
              },
            ]}
          />

          <Text style={labelStyle}>{t('modelCarForm.fields.description')}</Text>
          <TextInput
            value={f.info}
            onChangeText={(t) => ch('info', t)}
            placeholder={t('modelCarForm.placeholders.description')}
            placeholderTextColor={theme.sub}
            multiline
            style={[
              styles.textarea,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
              },
            ]}
          />

          <Text style={labelStyle}>{t('modelCarForm.fields.tags')}</Text>
          <TextInput
            value={tagsText}
            onChangeText={applyTagsText}
            placeholder={t('modelCarForm.placeholders.tags')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
                marginBottom: 14,
              },
            ]}
          />

          <Text style={labelStyle}>{t('modelCarForm.sections.priceValue')}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={String(f.priceUSD || '')}
              onChangeText={(t) => ch('priceUSD', t)}
              placeholder={t('currency.USD', 'USD')}
              placeholderTextColor={theme.sub}
              keyboardType="numeric"
              style={[
                styles.input,
                {
                  flex: 1,
                  color: theme.text,
                  backgroundColor: theme.card,
                  borderColor: theme.line,
                },
              ]}
            />
            <TextInput
              value={String(f.valueTRY || '')}
              onChangeText={(t) => ch('valueTRY', t)}
              placeholder={t('currency.TRY', 'TRY')}
              placeholderTextColor={theme.sub}
              keyboardType="numeric"
              style={[
                styles.input,
                {
                  flex: 1,
                  color: theme.text,
                  backgroundColor: theme.card,
                  borderColor: theme.line,
                },
              ]}
            />
          </View>

          <Text style={labelStyle}>{t('modelCarForm.sections.purchase')}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={String(f.purchaseUSD || '')}
              onChangeText={(t) => ch('purchaseUSD', t)}
              placeholder={t('currency.USD', 'USD')}
              placeholderTextColor={theme.sub}
              keyboardType="numeric"
              style={[
                styles.input,
                {
                  flex: 1,
                  color: theme.text,
                  backgroundColor: theme.card,
                  borderColor: theme.line,
                },
              ]}
            />
            <TextInput
              value={String(f.purchaseTRY || '')}
              onChangeText={(t) => ch('purchaseTRY', t)}
              placeholder={t('currency.TRY', 'TRY')}
              placeholderTextColor={theme.sub}
              keyboardType="numeric"
              style={[
                styles.input,
                {
                  flex: 1,
                  color: theme.text,
                  backgroundColor: theme.card,
                  borderColor: theme.line,
                },
              ]}
            />
          </View>

          <Text style={labelStyle}>{t('modelCarForm.sections.sale')}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={String(f.saleUSD || '')}
              onChangeText={(t) => ch('saleUSD', t)}
              placeholder={t('currency.USD', 'USD')}
              placeholderTextColor={theme.sub}
              keyboardType="numeric"
              style={[
                styles.input,
                {
                  flex: 1,
                  color: theme.text,
                  backgroundColor: theme.card,
                  borderColor: theme.line,
                },
              ]}
            />
            <TextInput
              value={String(f.saleTRY || '')}
              onChangeText={(t) => ch('saleTRY', t)}
              placeholder={t('currency.TRY', 'TRY')}
              placeholderTextColor={theme.sub}
              keyboardType="numeric"
              style={[
                styles.input,
                {
                  flex: 1,
                  color: theme.text,
                  backgroundColor: theme.card,
                  borderColor: theme.line,
                },
              ]}
            />
          </View>

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 20 }}>
            <CustomButton title={t('common.cancel')} onPress={onCancel} theme={theme} />
            <CustomButton
              title={initial ? t('common.save') : t('common.add')}
              onPress={save}
              theme={theme}
            />
          </View>
        </ScrollView>
      </View>
    </TouchableWithoutFeedback>
  );
}
