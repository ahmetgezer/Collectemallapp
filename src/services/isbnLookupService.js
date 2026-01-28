/**
 * ISBN Lookup Service
 * Fetches book details from OpenLibrary by ISBN
 * Simplest, most reliable approach for book collection
 */

export const lookupISBN = async (isbn) => {
  if (!isbn || isbn.length < 10) {
    console.log('⚠️ Invalid ISBN:', isbn);
    return null;
  }

  try {
    console.log(`🔍 Looking up ISBN: ${isbn}`);

    // OpenLibrary API for ISBN lookup
    const url = `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&jscmd=data&format=json`;

    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`⚠️ ISBN lookup failed: ${response.status}`);
      return null;
    }

    const data = await response.json();
    const key = `ISBN:${isbn}`;

    if (!data[key]) {
      console.log(`⚠️ No book found for ISBN: ${isbn}`);
      return null;
    }

    const book = data[key];

    const result = {
      isbn: isbn,
      title: book.title || '',
      subtitle: book.subtitle || '',
      authors: (book.authors || []).map((a) => a.name || a),
      publisher: book.publishers?.[0]?.name || '',
      publishedDate: book.publish_date || '',
      description: book.excerpts?.[0]?.text || '',
      imageUrl: book.cover?.medium || book.cover?.large || '',
      categories: (book.subjects || []).map((s) => s.name || s),
      pageCount: book.number_of_pages || 0,
      isbn10: book.isbn_10?.[0] || '',
      isbn13: book.isbn_13?.[0] || isbn,
    };

    console.log(`✅ Found book: ${result.title}`);
    return result;
  } catch (error) {
    console.error('❌ ISBN lookup error:', error);
    return null;
  }
};

/**
 * Search books by title/author
 * Uses OpenLibrary for reliable results
 */
export const searchBooks = async (query) => {
  if (!query || query.trim().length < 2) {
    console.log('⚠️ Search query too short');
    return [];
  }

  try {
    const encodedQuery = encodeURIComponent(query);
    console.log(`🔍 Searching books: "${query}"`);

    // OpenLibrary search API
    const url = `https://openlibrary.org/search.json?q=${encodedQuery}&limit=15`;

    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`⚠️ Search failed: ${response.status}`);
      return [];
    }

    const data = await response.json();

    const results = (data.docs || [])
      .filter((item) => {
        // Filter for books with covers
        return !!item.cover_id && !!item.title;
      })
      .map((item) => {
        const coverId = item.cover_id;
        const coverUrl = coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : '';

        return {
          isbn: (item.isbn || [])[0] || '',
          title: item.title || '',
          authors: item.author_name || [],
          publisher: (item.publisher || [])[0] || '',
          publishedDate: item.first_publish_year ? `${item.first_publish_year}` : '',
          imageUrl: coverUrl,
          source: 'openlibrary',
        };
      })
      .slice(0, 10);

    console.log(`✅ Found ${results.length} books`);
    return results;
  } catch (error) {
    console.error('❌ Search error:', error);
    return [];
  }
};

export default { lookupISBN, searchBooks };
