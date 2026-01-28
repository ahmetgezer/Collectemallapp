/**
 * Data Migration Utilities
 * Safely migrates existing items to new schema versions
 */

/**
 * Migrate a comic item to latest schema
 * Ensures all required fields exist
 */
export const migrateComicItem = (item) => {
  if (!item) return null;

  return {
    // Existing fields
    id: item.id,
    isbn: item.isbn,
    title: item.title,
    author: item.author,
    artist: item.artist,
    coverArtist: item.coverArtist,
    seriesName: item.seriesName,
    issueNumber: item.issueNumber,
    year: item.year,
    image: item.image,
    images: Array.isArray(item.images) ? item.images : item.image ? [item.image] : [],
    info: item.info,
    category: item.category,
    format: item.format,
    priceUSD: item.priceUSD,
    valueTRY: item.valueTRY,
    purchaseUSD: item.purchaseUSD,
    purchaseTRY: item.purchaseTRY,
    saleUSD: item.saleUSD,
    saleTRY: item.saleTRY,
    condition: item.condition,
    readStatus: item.readStatus,
    notes: item.notes,
    rating: item.rating,
    tags: Array.isArray(item.tags) ? item.tags : [],
    createdAt: item.createdAt,
    activity: Array.isArray(item.activity) ? item.activity : [],

    // NEW: Price history (initialize if missing)
    priceHistory: Array.isArray(item.priceHistory)
      ? item.priceHistory
      : item.valueTRY
        ? [
            {
              date: item.createdAt || new Date().toISOString(),
              price: item.valueTRY,
              source: 'manual',
              currency: 'TRY',
            },
          ]
        : [],

    // NEW: Grading info placeholder (for future CGC/PSA integration)
    grading: item.grading || null,
  };
};

/**
 * Migrate a figure item to latest schema
 */
export const migrateFigureItem = (item) => {
  if (!item) return null;

  return {
    // Existing fields
    id: item.id,
    name: item.name,
    brand: item.brand,
    line: item.line,
    series: item.series,
    character: item.character,
    scale: item.scale,
    material: item.material,
    year: item.year,
    image: item.image,
    images: Array.isArray(item.images) ? item.images : item.image ? [item.image] : [],
    info: item.info,
    priceUSD: item.priceUSD,
    valueTRY: item.valueTRY,
    purchaseUSD: item.purchaseUSD,
    purchaseTRY: item.purchaseTRY,
    saleUSD: item.saleUSD,
    saleTRY: item.saleTRY,
    condition: item.condition,
    boxState: item.boxState,
    accessoryState: item.accessoryState,
    notes: item.notes,
    rating: item.rating,
    tags: Array.isArray(item.tags) ? item.tags : [],
    createdAt: item.createdAt,
    activity: Array.isArray(item.activity) ? item.activity : [],

    // NEW: Price history
    priceHistory: Array.isArray(item.priceHistory)
      ? item.priceHistory
      : item.valueTRY
        ? [
            {
              date: item.createdAt || new Date().toISOString(),
              price: item.valueTRY,
              source: 'manual',
              currency: 'TRY',
            },
          ]
        : [],
  };
};

/**
 * Migrate a model car item to latest schema
 */
export const migrateModelCarItem = (item) => {
  if (!item) return null;

  return {
    // Existing fields
    id: item.id,
    name: item.name,
    brand: item.brand,
    line: item.line,
    series: item.series,
    scale: item.scale,
    color: item.color,
    year: item.year,
    image: item.image,
    images: Array.isArray(item.images) ? item.images : item.image ? [item.image] : [],
    info: item.info,
    priceUSD: item.priceUSD,
    valueTRY: item.valueTRY,
    purchaseUSD: item.purchaseUSD,
    purchaseTRY: item.purchaseTRY,
    saleUSD: item.saleUSD,
    saleTRY: item.saleTRY,
    condition: item.condition,
    cardState: item.cardState,
    purchaseType: item.purchaseType,
    barcode: item.barcode,
    notes: item.notes,
    rating: item.rating,
    tags: Array.isArray(item.tags) ? item.tags : [],
    createdAt: item.createdAt,
    activity: Array.isArray(item.activity) ? item.activity : [],

    // NEW: Price history
    priceHistory: Array.isArray(item.priceHistory)
      ? item.priceHistory
      : item.valueTRY
        ? [
            {
              date: item.createdAt || new Date().toISOString(),
              price: item.valueTRY,
              source: 'manual',
              currency: 'TRY',
            },
          ]
        : [],
  };
};

/**
 * Batch migrate collection to latest schema
 */
export const migrateCollection = (items, type = 'comics') => {
  if (!Array.isArray(items)) return [];

  const migrator =
    type === 'comics'
      ? migrateComicItem
      : type === 'figures'
        ? migrateFigureItem
        : migrateModelCarItem;

  return items.map((item) => migrator(item)).filter(Boolean);
};
