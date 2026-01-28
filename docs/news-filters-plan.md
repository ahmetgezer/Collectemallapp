# News Filters Slice Plan

Goal: Separate filter/sort UI state from collections and apply memoized selectors without touching Root.

State (newsFilters):

- query: text search
- sources: array of source names (e.g., ["CBR","AIPT"]) – empty means all
- dateRange: { from, to }
- sort: 'date-desc' | 'date-asc' | 'score'

Actions:

- setQuery(q), setSources(list), setDateRange(range), setSort(s), resetFilters()

Selectors:

- selectFilteredNews(items, filters): applies query/source/date filters; memoized with shallow JSON key
- selectSortedNews(items, sort): sorts by date or score; memoized

Integration Notes:

- Keep Root untouched. Wire this slice into existing store (e.g., Zustand) by composing slices.
- Use selectors in UI components that render the news list; pass `getCachedComicNews()` + refreshed list through selectors.
- Do not change `comicNews` service; selectors operate on its output.

Performance:

- Lightweight memo avoids re-computation on identical inputs.
- For larger lists or complex filters, consider `reselect` later.

Testing:

- Unit-test selectors with small fixtures for query/source/date and sort cases.
