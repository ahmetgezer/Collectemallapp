// src/utils/normalizeImageUrl.js
export function normalizeImageUrl(u) {
  if (!u) return null;
  let url = String(u).trim();

  // //covers.openlibrary.org/... gibi şeması olmayan linkler
  if (url.startsWith('//')) url = 'https:' + url;

  // http'yi https'e yükselt
  if (url.startsWith('http://')) url = 'https://' + url.slice(7);

  // openlibrary bazı endpointleri http döndürebilir → zorla https
  url = url.replace(/^https?:\/\/covers\.openlibrary\.org\//, 'https://covers.openlibrary.org/');
  url = url.replace(/^https?:\/\/books\.googleapis\.com\//, 'https://books.googleapis.com/');

  return url;
}
