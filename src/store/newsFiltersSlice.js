// Haber filtre/sıralama slice (Root'a dokunmadan, bağımsız)
// Zustand veya mevcut store yapısına entegre edilmek üzere hafif bir slice.

export const initialNewsFilters = {
  query: '',
  sources: [], // ör: ['CBR','AIPT'] boş ise tümü
  dateRange: { from: null, to: null },
  sort: 'date-desc', // 'date-asc' | 'score'
};

export function createNewsFiltersSlice(set) {
  return {
    newsFilters: { ...initialNewsFilters },
    setQuery: (query) => set((s) => ({ newsFilters: { ...s.newsFilters, query } })),
    setSources: (sources) => set((s) => ({ newsFilters: { ...s.newsFilters, sources } })),
    setDateRange: (dateRange) => set((s) => ({ newsFilters: { ...s.newsFilters, dateRange } })),
    setSort: (sort) => set((s) => ({ newsFilters: { ...s.newsFilters, sort } })),
    resetFilters: () => set({ newsFilters: { ...initialNewsFilters } }),
  };
}

// Basit memoize yardımcıları (kütüphane gerekmeden küçük memo)
function shallowKey(obj) {
  return JSON.stringify(obj);
}

let memoFilter = { key: '', inputKey: '', out: [] };
export function selectFilteredNews(items = [], filters = initialNewsFilters) {
  const key = shallowKey(filters);
  const inputKey = Array.isArray(items) ? items.length + ':' + (items[0]?.link || '') : '0';
  if (memoFilter.key === key && memoFilter.inputKey === inputKey) return memoFilter.out;

  const q = String(filters.query || '').toLowerCase();
  const srcs = Array.isArray(filters.sources) ? filters.sources.map((s) => s.toLowerCase()) : [];
  const { from, to } = filters.dateRange || {};

  const out = items.filter((it) => {
    const t = String(it.title || '').toLowerCase();
    const s = String(it.source || '').toLowerCase();
    const d = typeof it.date === 'number' ? it.date : 0;
    if (q && !t.includes(q)) return false;
    if (srcs.length && !srcs.includes(s)) return false;
    if (from && d < new Date(from).getTime()) return false;
    if (to && d > new Date(to).getTime()) return false;
    return true;
  });

  memoFilter = { key, inputKey, out };
  return out;
}

let memoSort = { key: '', inputKey: '', out: [] };
export function selectSortedNews(items = [], sort = 'date-desc') {
  const key = String(sort);
  const inputKey = Array.isArray(items) ? items.length + ':' + (items[0]?.link || '') : '0';
  if (memoSort.key === key && memoSort.inputKey === inputKey) return memoSort.out;

  const arr = [...items];
  if (sort === 'date-asc') arr.sort((a, b) => (a.date || 0) - (b.date || 0));
  else if (sort === 'score') arr.sort((a, b) => (b._score || 0) - (a._score || 0));
  else arr.sort((a, b) => (b.date || 0) - (a.date || 0));

  memoSort = { key, inputKey, out: arr };
  return arr;
}
