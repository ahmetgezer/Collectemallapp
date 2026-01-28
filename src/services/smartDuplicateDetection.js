// src/services/smartDuplicateDetection.js
/**
 * Smart Duplicate Detection & Auto-Merge Service
 * Automatically detects and suggests merging of duplicate items
 */

import { slug } from '../utils/collectionHelpers';

/**
 * Generate unique key for deduplication
 */
function generateKey(item, type = 'comics') {
  if (type === 'comics') {
    const key =
      `${slug(item.seriesName || '')}|${slug(item.title || '')}|${String(item.issueNumber || '').trim()}`.trim();
    __DEV__ &&
      console.log('🔑 Key generated:', {
        seriesName: item.seriesName,
        title: item.title,
        issueNumber: item.issueNumber,
        key,
      });
    return key;
  } else if (type === 'figures') {
    return `${slug(item.name || '')}|${slug(item.brand || '')}`.trim();
  } else if (type === 'modelcars') {
    return `${slug(item.name || '')}|${slug(item.brand || '')}|${slug(item.series || '')}`.trim();
  }
  return '';
}

/**
 * Find potential duplicates for a single item
 * Returns items that match by key
 */
export function findDuplicatesForItem(newItem, existingList, type = 'comics') {
  const newKey = generateKey(newItem, type);
  __DEV__ && console.log('🔑 Smart Duplicate: generateKey =', newKey);

  if (!newKey) return []; // No key = no duplicates check possible

  const matches = existingList.filter((item) => {
    if (item.id === newItem.id) return false; // Same item
    const existingKey = generateKey(item, type);
    const isMatch = existingKey === newKey;
    if (isMatch) {
      __DEV__ && console.log('✅ Duplicate found:', { newKey, existingKey });
    }
    return isMatch;
  });

  __DEV__ && console.log('🔍 Smart Duplicate: Total matches =', matches.length);
  return matches;
}

/**
 * Calculate similarity score between two items (0-100)
 * Factors: matching fields, image, info, etc.
 */
export function calculateSimilarity(item1, item2, type = 'comics') {
  let matches = 0;
  let totalFields = 0;

  const fieldsToCheck =
    type === 'comics'
      ? ['title', 'seriesName', 'issueNumber', 'author', 'isbn']
      : type === 'figures'
        ? ['name', 'brand', 'series', 'character']
        : ['name', 'brand', 'series'];

  for (const field of fieldsToCheck) {
    totalFields++;
    if (item1[field] && item2[field]) {
      const v1 = String(item1[field]).toLowerCase().trim();
      const v2 = String(item2[field]).toLowerCase().trim();
      if (v1 === v2 || slug(v1) === slug(v2)) {
        matches++;
      }
    }
  }

  // Image match bonus
  if (item1.image && item2.image && item1.image === item2.image) {
    matches += 0.5;
  }

  return totalFields > 0 ? Math.round((matches / totalFields) * 100) : 0;
}

/**
 * Merge duplicate items (keep the richer one)
 */
export function mergeItems(items) {
  if (items.length < 2) return items[0];

  // Sort by richness: image > info > createdAt
  const sorted = [...items].sort((a, b) => {
    const aScore = (a.image ? 2 : 0) + (a.info ? 1 : 0);
    const bScore = (b.image ? 2 : 0) + (b.info ? 1 : 0);
    if (bScore !== aScore) return bScore - aScore;
    return Number(b.createdAt || 0) - Number(a.createdAt || 0);
  });

  const base = sorted[0];
  const merged = { ...base };

  // Merge fields from other items
  for (let i = 1; i < sorted.length; i++) {
    const item = sorted[i];
    for (const [key, value] of Object.entries(item)) {
      if (merged[key] == null || merged[key] === '') {
        merged[key] = value;
      }
    }

    // Merge arrays (tags, images, activity)
    if (Array.isArray(merged.tags) && Array.isArray(item.tags)) {
      merged.tags = [...new Set([...merged.tags, ...item.tags])];
    }

    if (Array.isArray(merged.images) && Array.isArray(item.images)) {
      merged.images = [...new Set([...merged.images, ...item.images])];
    }

    if (Array.isArray(merged.activity) && Array.isArray(item.activity)) {
      merged.activity = [...merged.activity, ...item.activity];
    }
  }

  // Sort activity by timestamp
  if (Array.isArray(merged.activity)) {
    merged.activity = merged.activity.sort((a, b) => Number(a.ts || 0) - Number(b.ts || 0));
    // Limit to last 100 entries
    if (merged.activity.length > 100) {
      merged.activity = merged.activity.slice(-100);
    }
  }

  // Ensure ID is consistent
  merged.id = base.id;

  return merged;
}

/**
 * Find all duplicate groups in a collection
 */
export function findAllDuplicateGroups(list, type = 'comics') {
  const keyMap = new Map();

  for (const item of list) {
    const key = generateKey(item, type);
    if (!key) continue;

    if (!keyMap.has(key)) {
      keyMap.set(key, []);
    }
    keyMap.get(key).push(item);
  }

  // Return groups with 2+ items
  return [...keyMap.values()].filter((group) => group.length > 1);
}

/**
 * Smart duplicate detection with similarity scoring
 */
export function detectDuplicatesWithScores(newItem, existingList, type = 'comics') {
  const duplicates = findDuplicatesForItem(newItem, existingList, type);

  if (duplicates.length === 0) return null;

  // Score each duplicate
  const scored = duplicates.map((dup) => ({
    item: dup,
    similarity: calculateSimilarity(newItem, dup, type),
  }));

  // Sort by similarity
  scored.sort((a, b) => b.similarity - a.similarity);

  return scored;
}

/**
 * Auto-dedupe suggestion for new item
 */
export function getSuggestedMerges(
  newItem,
  existingList,
  type = 'comics',
  similarityThreshold = 70
) {
  __DEV__ &&
    console.log('🔍 Smart Duplicate Detection:', {
      title: newItem?.title || newItem?.name,
      existingCount: existingList?.length,
      threshold: similarityThreshold,
    });

  const scored = detectDuplicatesWithScores(newItem, existingList, type);

  // Eğer key tam eşleşiyorsa, similarity threshold'u dikkate alma
  const keyMatches = findDuplicatesForItem(newItem, existingList, type);
  if (keyMatches.length > 0) {
    __DEV__ && console.log('⚠️ Key match detected, forcing modal!');
    return keyMatches.map((item) => ({
      existingItem: item,
      similarity: calculateSimilarity(newItem, item, type),
      mergedResult: mergeItems([newItem, item]),
    }));
  }

  if (!scored) {
    __DEV__ && console.log('✅ No duplicates found');
    return [];
  }

  const result = scored
    .filter((s) => s.similarity >= similarityThreshold)
    .map((s) => ({
      existingItem: s.item,
      similarity: s.similarity,
      mergedResult: mergeItems([newItem, s.item]),
    }));

  __DEV__ && console.log('⚠️ Duplicates detected:', result.length, 'matches');
  return result;
}

export default {
  generateKey,
  findDuplicatesForItem,
  calculateSimilarity,
  mergeItems,
  findAllDuplicateGroups,
  detectDuplicatesWithScores,
  getSuggestedMerges,
};
