export function insertLibraryAds(items, ad, { startIndex = 5, interval = 20 } = {}) {
  if (!ad || !Array.isArray(items) || items.length < startIndex + 1) return items;
  const list = [...items];
  let inserted = 0;
  const baseId = ad.id || 'library-ad';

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
