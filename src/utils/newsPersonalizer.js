// utils/newsPersonalizer.js
// Haber ve öneri listesini kullanıcı profiline göre filtreler/sıralar

/**
 * @param {Array} newsList - Tüm haber/öneri objeleri
 * @param {Object} profile - Kullanıcı ilgi alanı profili (ör: analyzeFigureProfile çıktısı)
 * @param {Array} keys - Hangi alanlarda eşleşme aranacak (örn: ['brand','series','character'])
 * @returns {Array} - Kişiselleştirilmiş ve sıralanmış haber/öneri listesi
 */
export function personalizeNews(newsList, profile, keys) {
  if (!profile || !newsList) return newsList || [];
  // Skorla ve sırala
  return [...newsList]
    .map((item) => {
      let score = 0;
      keys.forEach((key) => {
        const tops = profile[`top${key.charAt(0).toUpperCase() + key.slice(1)}s`];
        if (tops && tops.length > 0 && tops.includes(item[key])) score += 1;
      });
      return { ...item, _personalScore: score };
    })
    .sort((a, b) => b._personalScore - a._personalScore);
}
