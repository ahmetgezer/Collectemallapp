export function computeLevel(totalXp) {
  const xp = Math.max(0, Number(totalXp || 0));
  let level = 1;
  let remaining = xp;
  let nextCost = 100;

  while (remaining >= nextCost) {
    remaining -= nextCost;
    level += 1;
    nextCost = 100 + (level - 1) * 40;
    if (level > 200) break;
  }

  const progress = nextCost > 0 ? remaining / nextCost : 0;
  return { level, xpIntoLevel: remaining, xpForNext: nextCost, progress };
}

export const BADGE_CATALOG = [
  {
    id: 'profile_complete',
    xp: 80,
    icon: '🪪',
    title: { tr: 'Profil Hazır', en: 'Profile Ready' },
    desc: { tr: 'Profil bilgilerini tamamladın.', en: 'You completed your profile.' },
    category: 'profile',
    rarity: 'rare',
  },
  {
    id: 'first_item_comics',
    xp: 10,
    icon: '📚',
    title: { tr: 'İlk Çizgi Roman', en: 'First Comic' },
    desc: { tr: 'İlk çizgi romanını ekledin.', en: 'You added your first comic.' },
    category: 'collection',
    rarity: 'common',
  },
  {
    id: 'first_item_figures',
    xp: 10,
    icon: '🗿',
    title: { tr: 'İlk Figür', en: 'First Figure' },
    desc: { tr: 'İlk figürünü ekledin.', en: 'You added your first figure.' },
    category: 'collection',
    rarity: 'common',
  },
  {
    id: 'first_item_modelcars',
    xp: 10,
    icon: '🏎️',
    title: { tr: 'İlk Model Araba', en: 'First Model Car' },
    desc: { tr: 'İlk model arabanı ekledin.', en: 'You added your first model car.' },
    category: 'collection',
    rarity: 'common',
  },
  {
    id: 'first_item_manga',
    xp: 10,
    icon: '📖',
    title: { tr: 'İlk Manga', en: 'First Manga' },
    desc: { tr: 'İlk manganı ekledin.', en: 'You added your first manga.' },
    category: 'collection',
    rarity: 'common',
  },
  {
    id: 'collector_10',
    xp: 20,
    icon: '🎒',
    title: { tr: 'Koleksiyoner (10)', en: 'Collector (10)' },
    desc: { tr: 'Toplam 10 ürün ekledin.', en: 'You added 10 items in total.' },
    category: 'collection',
    rarity: 'common',
  },
  {
    id: 'collector_50',
    xp: 60,
    icon: '🧰',
    title: { tr: 'Koleksiyoner (50)', en: 'Collector (50)' },
    desc: { tr: 'Toplam 50 ürün ekledin.', en: 'You added 50 items in total.' },
    category: 'collection',
    rarity: 'rare',
  },
  {
    id: 'collector_100',
    xp: 120,
    icon: '🏆',
    title: { tr: 'Koleksiyoner (100)', en: 'Collector (100)' },
    desc: { tr: 'Toplam 100 ürün ekledin.', en: 'You added 100 items in total.' },
    category: 'collection',
    rarity: 'epic',
  },
  {
    id: 'collector_250',
    xp: 260,
    icon: '👑',
    title: { tr: 'Koleksiyoner (250)', en: 'Collector (250)' },
    desc: { tr: 'Toplam 250 ürün ekledin.', en: 'You added 250 items in total.' },
    category: 'collection',
    rarity: 'legendary',
  },
  {
    id: 'favorites_10',
    xp: 25,
    icon: '⭐',
    title: { tr: 'Favori Avcısı', en: 'Favorite Hunter' },
    desc: { tr: 'Toplam 10 favori yaptın.', en: 'You marked 10 favorites.' },
    category: 'engagement',
    rarity: 'common',
  },
  {
    id: 'favorites_50',
    xp: 90,
    icon: '🌟',
    title: { tr: 'Favori Ustası', en: 'Favorite Master' },
    desc: { tr: 'Toplam 50 favori yaptın.', en: 'You marked 50 favorites.' },
    category: 'engagement',
    rarity: 'rare',
  },
  {
    id: 'cloud_sync_first',
    xp: 40,
    icon: '☁️',
    title: { tr: 'Buluta İlk Senkron', en: 'First Cloud Sync' },
    desc: {
      tr: 'İlk kez buluta senkron yaptın.',
      en: 'You synced to the cloud for the first time.',
    },
    category: 'cloud',
    rarity: 'rare',
  },
  {
    id: 'export_first',
    xp: 20,
    icon: '📤',
    title: { tr: 'İlk Dışa Aktarım', en: 'First Export' },
    desc: { tr: 'İlk kez dışa aktarım yaptın.', en: 'You exported your data for the first time.' },
    category: 'data',
    rarity: 'common',
  },
];

export function getBadgeById(id) {
  return BADGE_CATALOG.find((b) => b.id === id) || null;
}
