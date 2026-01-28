import { IndexedSearchEngine } from '../src/utils/largeCollectionOptimizer';

describe('Fuzzy Search (IndexedSearchEngine)', () => {
  const comics = [
    { id: 1, title: 'Batman', author: 'Frank Miller', year: '1986' },
    { id: 2, title: 'Superman', author: 'Jerry Siegel', year: '1938' },
    { id: 3, title: 'Spider-Man', author: 'Stan Lee', year: '1962' },
    { id: 4, title: 'Daredevil', author: 'Frank Miller', year: '1964' },
    { id: 5, title: 'X-Men', author: 'Chris Claremont', year: '1963' },
  ];

  it('yazım hatalı aramalarda doğru sonuçları bulur', () => {
    const engine = new IndexedSearchEngine('comics');
    engine.buildIndex(comics);
    // "batmn" araması "Batman"'i bulmalı
    const results = engine.search('batmn', { fuzzy: true });
    expect(results.some((c) => c.title === 'Batman')).toBe(true);
    // "spderman" araması "Spider-Man"'i bulmalı
    expect(engine.search('spderman', { fuzzy: true }).some((c) => c.title === 'Spider-Man')).toBe(
      true
    );
    // "xmn" araması "X-Men"'i bulmalı
    expect(engine.search('xmn', { fuzzy: true }).some((c) => c.title === 'X-Men')).toBe(true);
  });

  it('boş aramada tüm koleksiyonu döndürür', () => {
    const engine = new IndexedSearchEngine('comics');
    engine.buildIndex(comics);
    const results = engine.search('', { fuzzy: true });
    expect(results.length).toBe(comics.length);
  });
});
