import { ensureArray } from './helpers';

export function buildComicFallbackSuggestions(form, collection, t) {
  const items = ensureArray(collection);
  if (!items.length) return [];

  const normStr = (value) =>
    String(value || '')
      .toLowerCase()
      .trim();
  const title = normStr(form?.title);
  const series = normStr(form?.seriesName || form?.series);
  const author = normStr(form?.author);
  const category = normStr(form?.category);
  const publisher = normStr(form?.publisher);
  const tokens = title.split(/[^a-z0-9]+/).filter((w) => w.length > 3);

  const scored = items.map((it) => {
    const itTitle = normStr(it?.title || it?.name);
    const itSeries = normStr(it?.seriesName || it?.series);
    const itAuthor = normStr(it?.author);
    const itCategory = normStr(it?.category);
    const itPublisher = normStr(it?.publisher);
    let score = 0;
    let reasonKey = '';

    if (series && itSeries && series === itSeries) {
      score += 3;
      reasonKey = reasonKey || 'details.similar.reasonSameSeries';
    }
    if (author && itAuthor && itAuthor.includes(author)) {
      score += 2;
      reasonKey = reasonKey || 'details.similar.reasonSameAuthor';
    }
    if (category && itCategory && category === itCategory) {
      score += 1;
      reasonKey = reasonKey || 'details.similar.reasonSameCategory';
    }
    if (publisher && itPublisher && itPublisher === publisher) {
      score += 1;
      reasonKey = reasonKey || 'details.similar.reasonSamePublisher';
    }
    if (tokens.length && tokens.some((w) => itTitle.includes(w))) {
      score += 1;
      reasonKey = reasonKey || 'details.similar.reasonSimilarTitle';
    }

    return { it, score, reasonKey };
  });

  let picks = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (!picks.length) {
    picks = items.slice(-3).map((it) => ({
      it,
      score: 0,
      reasonKey: 'details.similar.reasonRecentCollection',
    }));
  }

  return picks.map(({ it, reasonKey }) => ({
    title: it?.title || it?.name || t('details.similar.unknownTitle'),
    author: it?.author || it?.publisher || '',
    reason: t(reasonKey),
    image: it?.image || it?.cover || it?.thumbnail || it?.thumb || '',
  }));
}
