// src/utils/smartRecommendations.js
import { ensureArray } from './helpers';
import i18n from '../i18n';

function norm(s) {
  return (s || '').toString().toLowerCase().trim();
}

function similarityScore(a, b) {
  let score = 0;

  if (a.publisher && b.publisher && norm(a.publisher) === norm(b.publisher)) score += 3;
  if (a.character && b.character && norm(a.character) === norm(b.character)) score += 2;
  if (a.seriesName && b.seriesName && norm(a.seriesName) === norm(b.seriesName)) score += 2;
  if (a.category && b.category && norm(a.category) === norm(b.category)) score += 1;

  // yıl farkı yakınsa (örneğin 1-2 yıl)
  const yearA = parseInt(a.year);
  const yearB = parseInt(b.year);
  if (!isNaN(yearA) && !isNaN(yearB) && Math.abs(yearA - yearB) <= 2) score += 1;

  return score;
}

export async function getSmartComicSuggestions(collection, newComic) {
  const list = ensureArray(collection).filter(
    (it) => it.id !== newComic.id && it.isbn !== newComic.isbn
  );

  // 🔹 1. Yerel koleksiyondan benzerlik analizi
  const scored = list
    .map((it) => ({
      item: it,
      score: similarityScore(it, newComic),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (scored.length > 0) {
    console.log('📚 Yerel benzer öneriler:', scored);
    return scored.map((x) => ({
      title: x.item.title || x.item.seriesName || i18n.t('smartRecommendations.unnamed'),
      publisher: x.item.publisher || i18n.t('smartRecommendations.unknownPublisher'),
      author: x.item.author || x.item.publisher || i18n.t('smartRecommendations.unknownPublisher'),
      year: x.item.year || '-',
      image: x.item.image || null,
      link: null,
      local: true,
    }));
  }

  // 🔸 2. Koleksiyonda benzer yoksa fallback olarak OpenLibrary (çok genel)
  try {
    const query = `${newComic.publisher || ''} ${newComic.seriesName || ''} ${newComic.character || ''} comic superhero`;
    const res = await fetch(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=10`
    );
    const json = await res.json();
    const filtered = (json.docs || [])
      .filter((d) => d.title && !norm(d.title).includes(norm(newComic.title)))
      .slice(0, 3);

    return filtered.map((b) => ({
      title: b.title,
      publisher: b.publisher?.[0] || i18n.t('smartRecommendations.unknownPublisher'),
      author:
        b.author_name?.[0] || b.publisher?.[0] || i18n.t('smartRecommendations.unknownPublisher'),
      year: b.first_publish_year || '-',
      image: b.cover_i ? `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg` : null,
      link: b.key ? `https://openlibrary.org${b.key}` : null,
      local: false,
    }));
  } catch (err) {
    console.log('❌ OpenLibrary fallback error:', err);
    return [];
  }
}
