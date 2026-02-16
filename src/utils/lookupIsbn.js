// src/utils/lookupIsbn.js

function normalizeImageUrl(u) {
  if (!u) return null;
  let url = String(u).trim();
  if (url.startsWith('//')) url = 'https:' + url;
  if (url.startsWith('http://')) url = 'https://' + url.slice(7);
  url = url.replace(/^https?:\/\/covers\.openlibrary\.org\//, 'https://covers.openlibrary.org/');
  url = url.replace(/^https?:\/\/books\.googleapis\.com\//, 'https://books.googleapis.com/');
  url = url.replace(/^https?:\/\/books\.google\.com\//, 'https://books.google.com/');
  return url;
}

function pickYear(str) {
  const m = String(str || '').match(/\b(19|20)\d{2}\b/);
  return m ? m[0] : '';
}

function uniqArray(arr) {
  return Array.from(new Set((arr || []).filter(Boolean)));
}

function toIsbn13(isbn10) {
  const base = `978${isbn10.slice(0, 9)}`;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += parseInt(base[i], 10) * (i % 2 === 0 ? 1 : 3);
  }
  const check = (10 - (sum % 10)) % 10;
  return `${base}${check}`;
}

function toIsbn10(isbn13) {
  if (!isbn13.startsWith('978')) return '';
  const core = isbn13.slice(3, 12);
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += (10 - i) * parseInt(core[i], 10);
  }
  const mod = 11 - (sum % 11);
  const check = mod === 10 ? 'X' : mod === 11 ? '0' : String(mod);
  return `${core}${check}`;
}

function buildIsbnCandidates(clean) {
  const list = [clean];
  if (clean.length === 10) {
    list.push(toIsbn13(clean));
  } else if (clean.length === 13) {
    const alt10 = toIsbn10(clean);
    if (alt10) list.push(alt10);
  }
  return uniqArray(list);
}

async function fetchOpenLibraryBooksApi(clean) {
  try {
    const res = await fetch(
      `https://openlibrary.org/api/books?bibkeys=ISBN:${clean}&format=json&jscmd=data`
    );
    if (!res.ok) return null;
    const json = await res.json();
    const book = json && json[`ISBN:${clean}`];
    if (!book) return null;
    const authors = Array.isArray(book.authors)
      ? book.authors
          .map((a) => a?.name)
          .filter(Boolean)
          .join(', ')
      : '';
    const subjects = Array.isArray(book.subjects)
      ? book.subjects.map((s) => s?.name).filter(Boolean)
      : [];
    const image = normalizeImageUrl(
      book.cover?.large || book.cover?.medium || book.cover?.small || ''
    );
    return {
      isbn: clean,
      title: book.title || '',
      author: authors,
      year: pickYear(book.publish_date),
      image,
      info: book.notes?.value || book.notes || '',
      tags: uniqArray(subjects),
      publisher: Array.isArray(book.publishers)
        ? book.publishers[0]?.name || ''
        : book.publishers?.name || '',
    };
  } catch {
    return null;
  }
}

async function fetchOpenLibrary(clean) {
  try {
    const olRes = await fetch(`https://openlibrary.org/isbn/${clean}.json`);
    if (!olRes.ok) return null;
    const oJson = await olRes.json();
    let image = null;
    if (Array.isArray(oJson.covers) && oJson.covers.length) {
      image = `https://covers.openlibrary.org/b/id/${oJson.covers[0]}-L.jpg`;
    } else {
      image = `https://covers.openlibrary.org/b/isbn/${clean}-L.jpg`;
    }
    image = normalizeImageUrl(image);
    const subjects = Array.isArray(oJson.subjects) ? oJson.subjects : [];

    return {
      isbn: clean,
      title: oJson.title || '',
      author: (oJson.by_statement || '').trim(),
      year: pickYear(oJson.publish_date),
      image,
      info: typeof oJson.notes === 'string' ? oJson.notes : '',
      tags: uniqArray(subjects),
      publisher: (Array.isArray(oJson.publishers) ? oJson.publishers[0] : oJson.publishers) || '',
    };
  } catch {
    return null;
  }
}

async function fetchOpenLibrarySearch(clean) {
  try {
    const res = await fetch(
      `https://openlibrary.org/search.json?isbn=${encodeURIComponent(clean)}&limit=1`
    );
    if (!res.ok) return null;
    const json = await res.json();
    const doc = Array.isArray(json?.docs) ? json.docs[0] : null;
    if (!doc) return null;
    const coverId = doc?.cover_i;
    const image = coverId ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg` : null;
    const authors = Array.isArray(doc?.author_name) ? doc.author_name.join(', ') : '';
    return {
      isbn: clean,
      title: doc?.title || '',
      author: authors,
      year: pickYear(doc?.first_publish_year || doc?.publish_year?.[0]),
      image: normalizeImageUrl(image),
      info: '',
      tags: [],
      publisher: Array.isArray(doc?.publisher) ? doc.publisher[0] || '' : '',
    };
  } catch {
    return null;
  }
}

function mergeMissing(base, extra) {
  if (!extra) return base;
  return {
    ...base,
    author: base.author || extra.author || '',
    year: base.year || extra.year || '',
    image: base.image || extra.image || '',
    info: base.info || extra.info || '',
    tags: base.tags && base.tags.length ? base.tags : extra.tags || [],
    publisher: base.publisher || extra.publisher || '',
  };
}

/**
 * ISBN lookup (Google Books, then fill missing from OpenLibrary)
 */
export async function lookupIsbn(isbn) {
  try {
    const clean = String(isbn || '').replace(/[^0-9Xx]/g, '');
    if (!clean) return { ok: false, error: 'Invalid ISBN' };
    const candidates = buildIsbnCandidates(clean);

    // Google Books
    try {
      for (const candidate of candidates) {
        const url = `https://books.googleapis.com/books/v1/volumes?q=isbn:${candidate}`;
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 4000);
        const googleRes = await fetch(url, { signal: ctrl.signal });
        clearTimeout(t);
        if (!googleRes.ok) continue;
        const gJson = await googleRes.json();
        const gItem = gJson?.items?.[0];
        const info = gItem?.volumeInfo;
        if (info) {
          const imgs = info.imageLinks || {};
          const gCovers = [
            imgs.extraLarge,
            imgs.large,
            imgs.medium,
            imgs.thumbnail,
            imgs.smallThumbnail,
          ].map(normalizeImageUrl);
          const image = gCovers.find(Boolean) || null;

          const googleData = {
            isbn: candidate,
            title: info.title || '',
            author: (info.authors || []).join(', '),
            year: pickYear(info.publishedDate),
            image,
            info: info.description || '',
            tags: uniqArray(info.categories),
            publisher: (info.publisher || '').trim(),
          };

          const needsFallback = !googleData.author || !googleData.image || !googleData.year;
          if (needsFallback) {
            const olData = await fetchOpenLibrary(candidate);
            const olBooksData = await fetchOpenLibraryBooksApi(candidate);
            const olSearchData = await fetchOpenLibrarySearch(candidate);
            return {
              ok: true,
              source: olData || olBooksData || olSearchData ? 'google+openlibrary' : 'google',
              data: mergeMissing(mergeMissing(mergeMissing(googleData, olData), olBooksData), olSearchData),
            };
          }

          return {
            ok: true,
            source: 'google',
            data: googleData,
          };
        }
      }
    } catch (e) {
      console.log('Google Books error:', e?.message || e);
    }

    // OpenLibrary fallback
    for (const candidate of candidates) {
      const olData = await fetchOpenLibrary(candidate);
      const olBooksData = await fetchOpenLibraryBooksApi(candidate);
      const olSearchData = await fetchOpenLibrarySearch(candidate);
      if (olData || olBooksData || olSearchData) {
        return {
          ok: true,
          source: 'openlibrary',
          data: mergeMissing(mergeMissing(olData || { isbn: candidate }, olBooksData), olSearchData),
        };
      }
    }

    return { ok: false, error: 'No result' };
  } catch (e) {
    return { ok: false, error: e?.message || 'Unknown error' };
  }
}
