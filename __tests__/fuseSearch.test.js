const Fuse = require('fuse.js');

describe('Fuse.js Fuzzy Search', () => {
  const comics = [
    { id: 1, title: 'Batman', author: 'Frank Miller', year: '1986' },
    { id: 2, title: 'Superman', author: 'Jerry Siegel', year: '1938' },
    { id: 3, title: 'Spider-Man', author: 'Stan Lee', year: '1962' },
    { id: 4, title: 'Daredevil', author: 'Frank Miller', year: '1964' },
    { id: 5, title: 'X-Men', author: 'Chris Claremont', year: '1963' },
  ];
  const fuse = new Fuse(comics, {
    keys: ['title', 'author'],
    threshold: 0.7, // daha toleranslı
    minMatchCharLength: 1,
    distance: 100,
    ignoreLocation: true,
  });

  function searchWithEmptySupport(query) {
    if (!query || query.trim() === '') return comics;
    return fuse.search(query).map((r) => r.item);
  }

  it('yazım hatalı aramalarda doğru sonuçları bulur', () => {
    expect(searchWithEmptySupport('batmn').some((r) => r.title === 'Batman')).toBe(true);
    expect(searchWithEmptySupport('spderman').some((r) => r.title === 'Spider-Man')).toBe(true);
    expect(searchWithEmptySupport('xmn').some((r) => r.title === 'X-Men')).toBe(true);
  });

  it('boş aramada tüm koleksiyonu döndürür', () => {
    expect(searchWithEmptySupport('').length).toBe(comics.length);
  });
});
