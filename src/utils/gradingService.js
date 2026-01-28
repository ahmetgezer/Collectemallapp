/**
 * Grading Service
 * Handles CGC/PSA grade lookups and caching
 * @module gradingService
 */

// Cache configuration (ready for implementation)
// const CACHE_KEY = 'grading.cache';
// const CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Grade standards
 */
export const GRADE_STANDARDS = {
  PSA: {
    name: 'PSA (Sportscard Grading)',
    scale: 10,
    grades: [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10],
  },
  CGC: {
    name: 'CGC Cards',
    scale: 10,
    grades: [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10],
  },
  SGC: {
    name: 'SGC',
    scale: 10,
    grades: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  },
  BGS: {
    name: 'BGS/Beckett',
    scale: 10,
    grades: [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10],
  },
};

/**
 * Grade condition descriptions
 */
export const GRADE_CONDITIONS = {
  10: { label: 'Gem Mint', description: 'Perfect or near-perfect condition' },
  9.5: { label: 'Gem Mint', description: 'Nearly perfect condition' },
  9: { label: 'Mint', description: 'Exceptional condition' },
  8.5: { label: 'NM/Mint', description: 'Near Mint to Mint' },
  8: { label: 'NM', description: 'Near Mint condition' },
  7.5: { label: 'NM-', description: 'Near Mint minus' },
  7: { label: 'EX-MT', description: 'Excellent-Mint' },
  6.5: { label: 'EX-MT', description: 'Excellent-Mint' },
  6: { label: 'EX', description: 'Excellent condition' },
  5.5: { label: 'EX-VG', description: 'Excellent-Very Good' },
  5: { label: 'VG-EX', description: 'Very Good-Excellent' },
  4.5: { label: 'VG', description: 'Very Good' },
  4: { label: 'VG', description: 'Very Good' },
  3.5: { label: 'G-VG', description: 'Good-Very Good' },
  3: { label: 'G', description: 'Good condition' },
  2.5: { label: 'G-FR', description: 'Good-Fair' },
  2: { label: 'FR', description: 'Fair condition' },
  1.5: { label: 'FR-PO', description: 'Fair-Poor' },
  1: { label: 'PO', description: 'Poor condition' },
  0.5: { label: 'FR-PO', description: 'Fair-Poor' },
};

/**
 * Mock PSA lookup data (would be replaced with real API)
 */
const MOCK_PSA_DATABASE = {
  'pokemon-base-set-charizard-4-102': {
    standard: 'PSA',
    grades: [
      { grade: 10, count: 45, price: 75000 },
      { grade: 9, count: 120, price: 35000 },
      { grade: 8, count: 210, price: 15000 },
      { grade: 7, count: 340, price: 6000 },
    ],
    lastUpdated: new Date().toISOString(),
  },
  'neca-tmnt-last-ronin': {
    standard: 'CGC',
    grades: [
      { grade: 9, count: 5, price: 450 },
      { grade: 8, count: 15, price: 250 },
      { grade: 7, count: 32, price: 120 },
    ],
    lastUpdated: new Date().toISOString(),
  },
};

/**
 * Look up grades for an item
 * @param {string} itemId - Item identifier
 * @param {string} itemType - Type: 'comic', 'figure', 'card'
 * @returns {Promise<Object>} Grade data or null
 */
export async function lookupGrades(itemId, itemType = 'comic') {
  if (!itemId) return null;

  try {
    // In production, this would call PSA/CGC API
    // For now, use mock data
    const mockResult = MOCK_PSA_DATABASE[itemId.toLowerCase()];

    if (mockResult) {
      return {
        found: true,
        itemId,
        itemType,
        standard: mockResult.standard,
        grades: mockResult.grades,
        lastUpdated: mockResult.lastUpdated,
        source: 'psa-api', // or 'cgc-api'
      };
    }

    return { found: false, itemId };
  } catch (error) {
    console.error('❌ Grade lookup error:', error);
    return { found: false, itemId, error: error.message };
  }
}

/**
 * Get average grade price
 * @param {Array} grades - Grade entries with grade and price
 * @returns {number} Average price or 0
 */
export function getAverageGradePrice(grades) {
  if (!Array.isArray(grades) || grades.length === 0) return 0;
  const total = grades.reduce((sum, g) => sum + (g.price || 0), 0);
  return Math.round(total / grades.length);
}

/**
 * Get high grade rarity
 * @param {Array} grades - Grade entries
 * @returns {Object} Rarity info for gem mint grades
 */
export function getHighGradeRarity(grades) {
  if (!Array.isArray(grades)) return null;

  const gemMint = grades.filter((g) => g.grade >= 9);
  const total = grades.reduce((sum, g) => sum + (g.count || 0), 0);

  if (gemMint.length === 0) return null;

  const gemTotal = gemMint.reduce((sum, g) => sum + (g.count || 0), 0);
  const percentage = total > 0 ? ((gemTotal / total) * 100).toFixed(1) : 0;

  return {
    gradeRange: `${gemMint[0].grade}-${gemMint[gemMint.length - 1].grade}`,
    count: gemTotal,
    percentage: parseFloat(percentage),
    rarity: percentage < 1 ? 'ultra-rare' : percentage < 5 ? 'very-rare' : 'rare',
  };
}

/**
 * Format grade for display
 * @param {number} grade - Grade value
 * @returns {string} Formatted grade
 */
export function formatGrade(grade) {
  if (grade == null) return 'Not Graded';
  const condition = GRADE_CONDITIONS[grade];
  return condition ? `${grade} ${condition.label}` : `${grade}`;
}

/**
 * Get grade color for UI display
 * @param {number} grade - Grade value
 * @returns {string} Hex color
 */
export function getGradeColor(grade) {
  if (grade >= 9) return '#4ade80'; // green - gem mint
  if (grade >= 7.5) return '#60a5fa'; // blue - excellent
  if (grade >= 6) return '#fbbf24'; // amber - very good
  if (grade >= 4) return '#f97316'; // orange - good
  return '#ef4444'; // red - poor
}

/**
 * Estimate grade from condition description
 * @param {string} condition - Condition text (Excellent, Very Good, etc)
 * @returns {number|null} Estimated grade or null
 */
export function estimateGradeFromCondition(condition) {
  if (!condition) return null;

  const condLower = condition.toLowerCase();

  if (condLower.includes('gem') || condLower.includes('perfect')) return 9.5;
  if (condLower.includes('mint') && !condLower.includes('near')) return 9;
  if (condLower.includes('near mint')) return 8;
  if (condLower.includes('excellent') && !condLower.includes('very')) return 7;
  if (condLower.includes('very good')) return 5;
  if (condLower.includes('good')) return 4;
  if (condLower.includes('fair')) return 2;
  if (condLower.includes('poor')) return 1;

  return null;
}

/**
 * Get grade tier (used for sorting/filtering)
 * @param {number} grade - Grade value
 * @returns {string} Tier: 'premium', 'high', 'mid', 'low'
 */
export function getGradeTier(grade) {
  if (grade == null) return 'ungraded';
  if (grade >= 8.5) return 'premium';
  if (grade >= 7) return 'high';
  if (grade >= 5) return 'mid';
  return 'low';
}

/**
 * Create grade history entry
 * @param {string} itemId - Item ID
 * @param {number} grade - Grade value
 * @param {string} standard - PSA/CGC/etc
 * @param {string} certificateNumber - Grade certificate
 * @returns {Object} History entry
 */
export function createGradeEntry(itemId, grade, standard = 'PSA', certificateNumber = null) {
  return {
    id: `${itemId}-${Date.now()}`,
    itemId,
    grade,
    standard,
    certificateNumber,
    date: new Date().toISOString(),
    source: 'manual',
  };
}

/**
 * Validate grade value
 * @param {number} grade - Grade to validate
 * @param {string} standard - PSA/CGC/SGC
 * @returns {boolean} Valid or not
 */
export function isValidGrade(grade, standard = 'PSA') {
  if (grade == null) return false;
  const std = GRADE_STANDARDS[standard];
  return std && std.grades.includes(grade);
}

/**
 * Get grade progression (for historical tracking)
 * @param {Array} entries - Grade history entries
 * @returns {Array} Sorted by date
 */
export function getGradeProgression(entries) {
  if (!Array.isArray(entries)) return [];
  return entries.sort((a, b) => new Date(a.date) - new Date(b.date));
}
