import { ensureArray } from './helpers';

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .trim();
}

function tokenize(value) {
  return normalizeText(value)
    .split(/[^a-z0-9]+/g)
    .map((x) => x.trim())
    .filter((x) => x.length >= 3);
}

function pickImage(item) {
  const candidate =
    item?.image ||
    item?.cover ||
    item?.thumbnail ||
    item?.thumb ||
    (Array.isArray(item?.images) ? item.images[0] : null) ||
    '';
  if (typeof candidate !== 'string') return '';
  return candidate.trim();
}

function scoreFigureMatch(item, suggestion) {
  const itemTitle = normalizeText(item?.name || item?.title);
  const itemBrand = normalizeText(item?.brand || item?.manufacturer);
  const itemLine = normalizeText(item?.line || item?.series);
  const itemCategory = normalizeText(item?.category);
  const itemCharacter = normalizeText(item?.character);

  const sugTitle = normalizeText(suggestion?.title || suggestion?.name);
  const sugBrand = normalizeText(suggestion?.brand || suggestion?.manufacturer || suggestion?.author);
  const sugLine = normalizeText(suggestion?.line || suggestion?.series);
  const sugCategory = normalizeText(suggestion?.category);
  const sugCharacter = normalizeText(suggestion?.character);

  let score = 0;

  if (!itemTitle || !sugTitle) return score;

  if (itemTitle === sugTitle) score += 6;
  if (itemTitle.includes(sugTitle) || sugTitle.includes(itemTitle)) score += 3;

  const titleTokens = tokenize(sugTitle);
  if (titleTokens.length) {
    const hitCount = titleTokens.filter((t) => itemTitle.includes(t)).length;
    score += Math.min(hitCount, 3);
  }

  if (sugBrand && itemBrand && sugBrand === itemBrand) score += 2;
  if (sugLine && itemLine && sugLine === itemLine) score += 1;
  if (sugCategory && itemCategory && sugCategory === itemCategory) score += 1;
  if (sugCharacter && itemCharacter && sugCharacter === itemCharacter) score += 1;

  return score;
}

function findBestLocalMatch(suggestion, existingFigures) {
  const list = ensureArray(existingFigures);
  let best = null;

  for (const item of list) {
    const score = scoreFigureMatch(item, suggestion);
    if (!best || score > best.score) best = { item, score };
  }

  // 8+ ~= strong confidence. lower values are usually noisy partial matches.
  if (!best || best.score < 8) return null;
  return best.item;
}

function normalizeSuggestion(raw) {
  const title = String(raw?.title || raw?.name || '').trim();
  if (!title) return null;

  const author = String(raw?.author || raw?.brand || raw?.manufacturer || '').trim();
  const brand = String(raw?.brand || raw?.author || '').trim();
  const manufacturer = String(raw?.manufacturer || '').trim();
  // Ignore raw AI image fields for figures; they are often noisy.
  // We only attach image from trusted local matches.
  const image = '';

  return {
    ...raw,
    title,
    name: title,
    author,
    brand,
    manufacturer,
    image,
    type: 'figure',
  };
}

function looksUnrelatedToContext(item, contextFigure) {
  const ctxBrand = normalizeText(contextFigure?.brand || contextFigure?.manufacturer);
  const itemBrand = normalizeText(item?.brand || item?.manufacturer || item?.author);
  if (!ctxBrand || !itemBrand || ctxBrand === itemBrand) return false;

  const contextTokens = tokenize(
    `${contextFigure?.name || contextFigure?.title || ''} ${contextFigure?.character || ''}`
  ).filter((t) => t.length >= 4);
  if (!contextTokens.length) return true;

  const itemTitle = normalizeText(item?.title || item?.name);
  const hasOverlap = contextTokens.some((token) => itemTitle.includes(token));
  return !hasOverlap;
}

function isDuplicateSuggestion(a, b) {
  const aTitle = normalizeText(a?.title || a?.name);
  const bTitle = normalizeText(b?.title || b?.name);
  const aBrand = normalizeText(a?.brand || a?.manufacturer || a?.author);
  const bBrand = normalizeText(b?.brand || b?.manufacturer || b?.author);
  if (!aTitle || !bTitle) return false;
  if (aTitle !== bTitle) return false;
  if (!aBrand || !bBrand) return true;
  return aBrand === bBrand;
}

export function sanitizeFigureSuggestions(rawSuggestions, contextFigure, existingFigures, max = 3) {
  const normalizedContextName = normalizeText(contextFigure?.name || contextFigure?.title);
  const normalizedContextBrand = normalizeText(contextFigure?.brand || contextFigure?.manufacturer);

  const normalized = ensureArray(rawSuggestions).map(normalizeSuggestion).filter(Boolean);
  const unique = [];

  for (const item of normalized) {
    const itemName = normalizeText(item?.title || item?.name);
    const itemBrand = normalizeText(item?.brand || item?.manufacturer || item?.author);

    const sameAsContext =
      !!normalizedContextName &&
      itemName === normalizedContextName &&
      (!normalizedContextBrand || !itemBrand || itemBrand === normalizedContextBrand);
    if (sameAsContext) continue;
    if (looksUnrelatedToContext(item, contextFigure)) continue;

    const exists = unique.some((u) => isDuplicateSuggestion(u, item));
    if (exists) continue;

    const localMatch = findBestLocalMatch(item, existingFigures);
    if (localMatch) {
      const localImage = pickImage(localMatch);
      if (localImage) item.image = localImage;
      if (!item.brand && localMatch?.brand) item.brand = String(localMatch.brand);
      if (!item.manufacturer && localMatch?.manufacturer) {
        item.manufacturer = String(localMatch.manufacturer);
      }
      if (!item.author && (localMatch?.brand || localMatch?.manufacturer)) {
        item.author = String(localMatch.brand || localMatch.manufacturer);
      }
    }

    unique.push(item);
    if (unique.length >= max) break;
  }

  return unique;
}
