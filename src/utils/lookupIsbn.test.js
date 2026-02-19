/* eslint-env jest */
import { lookupIsbn } from './lookupIsbn';

describe('lookupIsbn', () => {
  const realFetch = global.fetch;

  afterEach(() => {
    global.fetch = realFetch;
    jest.restoreAllMocks();
  });

  test('returns Google Books result when available', async () => {
    const googleResponse = {
      ok: true,
      json: async () => ({
        items: [
          {
            volumeInfo: {
              title: 'Test Book',
              authors: ['John Doe'],
              publishedDate: '2019-05-01',
              description: 'A book.',
              categories: ['Comics', 'Graphic Novels'],
              publisher: 'ACME',
              imageLinks: { thumbnail: 'http://books.googleapis.com/img.jpg' },
            },
          },
        ],
      }),
    };

    global.fetch = jest.fn().mockResolvedValueOnce(googleResponse);

    const r = await lookupIsbn('9780306406157');
    expect(r.ok).toBe(true);
    expect(r.source).toBe('google');
    expect(r.data.title).toBe('Test Book');
    expect(r.data.author).toBe('John Doe');
    expect(r.data.year).toBe('2019');
    expect(r.data.image.startsWith('https://')).toBe(true);
    expect(Array.isArray(r.data.tags)).toBe(true);
    expect(r.data.tags.length).toBe(0);
  });

  test('falls back to OpenLibrary when Google has no items', async () => {
    const googleEmpty = { ok: true, json: async () => ({ items: [] }) };
    const openLibraryRes = {
      ok: true,
      json: async () => ({
        title: 'OL Book',
        by_statement: 'Jane Roe',
        publish_date: '1999',
        covers: [12345],
        subjects: ['Sci-Fi'],
        publishers: ['OL Pub'],
      }),
    };

    global.fetch = jest.fn((url) => {
      if (String(url).includes('books.googleapis.com')) {
        return Promise.resolve(googleEmpty);
      }
      if (String(url).includes('openlibrary.org/isbn/')) {
        return Promise.resolve(openLibraryRes);
      }
      if (String(url).includes('openlibrary.org/api/books')) {
        return Promise.resolve({ ok: true, json: async () => ({}) });
      }
      return Promise.resolve({ ok: false, json: async () => ({}) });
    });

    const r = await lookupIsbn('0-201-53082-1');
    expect(r.ok).toBe(true);
    expect(r.source).toBe('openlibrary');
    expect(r.data.title).toBe('OL Book');
    expect(r.data.author).toBe('Jane Roe');
    expect(r.data.year).toBe('1999');
    expect(r.data.image).toMatch(/covers\.openlibrary\.org/);
    expect(Array.isArray(r.data.tags)).toBe(true);
    expect(r.data.tags.length).toBe(0);
  });
});
