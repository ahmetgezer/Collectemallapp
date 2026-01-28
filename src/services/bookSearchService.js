import Constants from 'expo-constants';

/**
 * Unified book/comic search service
 * Uses multiple APIs for maximum coverage:
 * - Google Books API (broad coverage)
 * - OpenLibrary API (free, no auth needed)
 * - DC Comics via OpenLibrary (DC comics)
 */

const searchGoogleBooks = async (keywords) => {
  try {
    // Try multiple paths to get the API key
    const apiKey =
      Constants?.expoConfig?.extra?.GOOGLE_BOOKS_API_KEY ||
      Constants?.manifest?.extra?.GOOGLE_BOOKS_API_KEY ||
      process.env.GOOGLE_BOOKS_API_KEY ||
      '';

    if (!apiKey) {
      console.log('⚠️ Google Books API key not configured, skipping Google Books search');
      return [];
    }

    const query = Array.isArray(keywords) ? keywords.join(' ') : keywords;
    const encodedQuery = encodeURIComponent(query);

    // Search with filters for comics/graphic novels
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodedQuery}+comic+graphic+novel&key=${apiKey}&maxResults=10&orderBy=relevance`;

    console.log(`📚 Google Books: searching for "${query}"`);

    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`⚠️ Google Books API error: ${response.status}`);
      return [];
    }

    const data = await response.json();
    const results = (data.items || []).map((item) => {
      const volumeInfo = item.volumeInfo || {};
      return {
        id: item.id,
        source: 'google-books',
        title: volumeInfo.title || '',
        subtitle: volumeInfo.subtitle || '',
        authors: volumeInfo.authors || [],
        publisher: volumeInfo.publisher || '',
        publishedDate: volumeInfo.publishedDate || '',
        description: volumeInfo.description || '',
        imageUrl: volumeInfo.imageLinks?.thumbnail || volumeInfo.imageLinks?.smallThumbnail || '',
        isbn:
          (volumeInfo.industryIdentifiers || []).find(
            (id) => id.type === 'ISBN_13' || id.type === 'ISBN_10'
          )?.identifier || '',
        categories: volumeInfo.categories || [],
        pageCount: volumeInfo.pageCount || 0,
        averageRating: volumeInfo.averageRating || 0,
      };
    });

    console.log(`✅ Google Books: found ${results.length} results`);
    return results;
  } catch (error) {
    console.error('❌ Google Books error:', error);
    return [];
  }
};

const searchOpenLibrary = async (keywords) => {
  try {
    const query = Array.isArray(keywords) ? keywords.join(' ') : keywords;
    const encodedQuery = encodeURIComponent(query);

    // OpenLibrary search - broader query without requiring has_fulltext
    const url = `https://openlibrary.org/search.json?q=${encodedQuery}&limit=15&sort=new&mode=everything`;

    console.log(`📖 OpenLibrary: searching for "${query}"`);

    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`⚠️ OpenLibrary error: ${response.status}`);
      return [];
    }

    const data = await response.json();
    const results = (data.docs || [])
      .filter((item) => {
        // Keep items with cover_id or that are books/comics
        const hasTitle = !!item.title;
        const isCover = !!item.cover_id;
        const isLikelyComic = (item.subject || []).some(
          (s) =>
            s.toLowerCase().includes('comic') ||
            s.toLowerCase().includes('graphic') ||
            s.toLowerCase().includes('superhero') ||
            s.toLowerCase().includes('batman') ||
            s.toLowerCase().includes('superman') ||
            s.toLowerCase().includes('spider') ||
            s.toLowerCase().includes('marvel') ||
            s.toLowerCase().includes('dc')
        );
        return hasTitle && (isCover || isLikelyComic);
      })
      .slice(0, 10)
      .map((item) => {
        const coverId = item.cover_id;
        const coverUrl = coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : '';

        return {
          id: item.key || item.title,
          source: 'openlibrary',
          title: item.title || '',
          authors: item.author_name || [],
          publisher: (item.publisher || [])[0] || '',
          publishedDate: item.first_publish_year ? `${item.first_publish_year}` : '',
          description: '',
          imageUrl: coverUrl,
          isbn: (item.isbn || [])[0] || '',
          categories: item.subject || [],
          pageCount: item.number_of_pages_median || 0,
          averageRating: 0,
        };
      });

    console.log(`✅ OpenLibrary: found ${results.length} results`);
    return results;
  } catch (error) {
    console.error('❌ OpenLibrary error:', error);
    return [];
  }
};

const searchDCComics = async (keywords) => {
  try {
    // DC Comics doesn't have official free API
    // We use OpenLibrary with broader search (don't require "DC Comics" in query)
    const query = Array.isArray(keywords) ? keywords.join(' ') : keywords;
    const encodedQuery = encodeURIComponent(query);

    const url = `https://openlibrary.org/search.json?q=${encodedQuery}&limit=20&sort=new&mode=everything`;

    console.log(`🔵 DC Comics (via OpenLibrary): searching for "${query}"`);

    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`⚠️ DC search error: ${response.status}`);
      return [];
    }

    const data = await response.json();
    const results = (data.docs || [])
      .filter((item) => {
        // Filter for comic/superhero related content
        const title = (item.title || '').toUpperCase();
        const subjects = (item.subject || []).map((s) => s.toUpperCase()).join(' ');
        const hasCover = !!item.cover_id;

        // Look for DC characters: Batman, Superman, Wonder Woman, Flash, Green Lantern, etc.
        const dcCharacters = [
          'BATMAN',
          'SUPERMAN',
          'WONDER WOMAN',
          'FLASH',
          'GREEN LANTERN',
          'AQUAMAN',
          'CYBORG',
          'ATOM',
          'HAWKMAN',
          'BLACK CANARY',
          'JUSTICE LEAGUE',
          'DC COMICS',
          'DC UNIVERSE',
          'GOTHAM',
        ];

        const hasDC = dcCharacters.some((char) => title.includes(char) || subjects.includes(char));

        return hasCover && hasDC;
      })
      .slice(0, 10)
      .map((item) => {
        const coverId = item.cover_id;
        const coverUrl = coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : '';

        return {
          id: item.key || item.title,
          source: 'dc-comics',
          title: item.title || '',
          authors: item.author_name || [],
          publisher: 'DC Comics',
          publishedDate: item.first_publish_year ? `${item.first_publish_year}` : '',
          description: '',
          imageUrl: coverUrl,
          isbn: (item.isbn || [])[0] || '',
          categories: item.subject || [],
          pageCount: item.number_of_pages_median || 0,
          averageRating: 0,
        };
      });

    console.log(`✅ DC Comics: found ${results.length} results`);
    return results;
  } catch (error) {
    console.error('❌ DC Comics search error:', error);
    return [];
  }
};

export const searchBooks = async (keywords) => {
  if (!keywords || (Array.isArray(keywords) && keywords.length === 0)) {
    console.log('⚠️ No keywords provided to searchBooks');
    return [];
  }

  try {
    console.log('🔍 Multi-source book search starting...');

    // Run all searches in parallel
    const [googleResults, openlibraryResults, dcResults] = await Promise.all([
      searchGoogleBooks(keywords),
      searchOpenLibrary(keywords),
      searchDCComics(keywords),
    ]);

    // Combine all results
    const allResults = [...googleResults, ...openlibraryResults, ...dcResults];

    // Remove duplicates based on title similarity
    const uniqueResults = Array.from(
      new Map(allResults.map((item) => [item.title.toLowerCase().trim(), item])).values()
    )
      .sort((a, b) => {
        // Prefer results with images
        if (!!a.imageUrl !== !!b.imageUrl) {
          return b.imageUrl ? 1 : -1;
        }
        // Prefer by rating/relevance
        return (b.averageRating || 0) - (a.averageRating || 0);
      })
      .slice(0, 10);

    console.log(`✅ Total unique results: ${uniqueResults.length}`);
    return uniqueResults;
  } catch (error) {
    console.error('❌ Multi-source search error:', error);
    return [];
  }
};

export default { searchBooks };
