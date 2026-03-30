export function insertLibraryAds(
  items,
  ad,
  { startIndex = 5, interval = 20, positions = null } = {}
) {
  if (!ad || !Array.isArray(items) || items.length === 0) return items;
  const list = [...items];
  const baseId = ad.id || 'library-ad';
  let inserted = 0;

  const normalizedPositions = Array.isArray(positions)
    ? positions
        .map((p) => Number(p))
        .filter((p) => Number.isFinite(p) && p >= 0)
        .sort((a, b) => a - b)
    : null;

  if (normalizedPositions && normalizedPositions.length > 0) {
    for (const index of normalizedPositions) {
      if (items.length < index + 1) continue;
      list.splice(index + inserted, 0, {
        __type: 'libraryAd',
        id: `${baseId}-${index}`,
        ad,
      });
      inserted += 1;
    }
    return list;
  }

  if (items.length < startIndex + 1) return items;

  for (let index = startIndex; index < items.length; index += interval) {
    list.splice(index + inserted, 0, {
      __type: 'libraryAd',
      id: `${baseId}-${index}`,
      ad,
    });
    inserted += 1;
  }

  return list;
}
