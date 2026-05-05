import { create } from 'zustand';
import { generateSalt, hashPinWithSalt } from '../../utils/security';
import { storage } from '../../utils/storage';
import { computeLevel, getBadgeById } from '../../badges/badgeCatalog';
import { computeXpDeltaForUpsert } from '../../gamification/xpRules';

const DEFAULT_BADGES_STATE = {
  unlocked: {}, // { [badgeId]: number (ts) }
  totalXp: 0,
  level: 1,
  xpIntoLevel: 0,
  xpForNext: 100,
  progress: 0,
  updatedAt: 0,
};

function normalizeBadgesState(input) {
  const raw = input && typeof input === 'object' ? input : {};
  const totalXp = Math.max(0, Number(raw.totalXp || 0));
  const unlocked =
    raw.unlocked && typeof raw.unlocked === 'object' && !Array.isArray(raw.unlocked)
      ? raw.unlocked
      : {};
  const computed = computeLevel(totalXp);
  return {
    ...DEFAULT_BADGES_STATE,
    unlocked,
    totalXp,
    level: computed.level,
    xpIntoLevel: computed.xpIntoLevel,
    xpForNext: computed.xpForNext,
    progress: computed.progress,
    updatedAt: Number(raw.updatedAt || 0) || Date.now(),
  };
}

const DEFAULT_MASTERY = {
  comicsXp: 0,
  figuresXp: 0,
  modelcarsXp: 0,
  updatedAt: 0,
};

function normalizeMastery(input) {
  const raw = input && typeof input === 'object' ? input : {};
  return {
    ...DEFAULT_MASTERY,
    comicsXp: Math.max(0, Number(raw.comicsXp || 0)),
    figuresXp: Math.max(0, Number(raw.figuresXp || 0)),
    modelcarsXp: Math.max(0, Number(raw.modelcarsXp || 0)),
    updatedAt: Number(raw.updatedAt || 0) || Date.now(),
  };
}

// Genel uygulama state'i için Zustand slice
const DEFAULT_CLOUD_STATUS = {
  lastSyncAt: 0, // ms
  lastDirection: null, // 'push' | 'pull' | null
  remoteUpdatedAt: 0, // ms (best-effort, from meta/main.updatedAt)
  hasConflict: false,
  lastError: null,
};

function normalizeCloudStatus(input) {
  const raw = input && typeof input === 'object' ? input : {};
  const lastSyncAt = Math.max(0, Number(raw.lastSyncAt || 0));
  const remoteUpdatedAt = Math.max(0, Number(raw.remoteUpdatedAt || 0));
  const lastDirection =
    raw.lastDirection === 'push' || raw.lastDirection === 'pull' ? raw.lastDirection : null;
  return {
    ...DEFAULT_CLOUD_STATUS,
    lastSyncAt,
    lastDirection,
    remoteUpdatedAt,
    hasConflict: raw.hasConflict === true,
    lastError: typeof raw.lastError === 'string' ? raw.lastError : null,
  };
}

const DEFAULT_STREAK = {
  current: 0,
  best: 0,
  lastDayKey: null, // 'YYYY-MM-DD'
  updatedAt: 0,
};

function dayKeyFromTs(ts) {
  const d = new Date(Number(ts || Date.now()));
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${da}`;
}

function normalizeStreak(input) {
  const raw = input && typeof input === 'object' ? input : {};
  return {
    ...DEFAULT_STREAK,
    current: Math.max(0, Number(raw.current || 0)),
    best: Math.max(0, Number(raw.best || 0)),
    lastDayKey: typeof raw.lastDayKey === 'string' ? raw.lastDayKey : null,
    updatedAt: Number(raw.updatedAt || 0) || Date.now(),
  };
}

function startOfWeekKey(ts) {
  const d = new Date(Number(ts || Date.now()));
  // Monday-based week key: YYYY-Www
  const date = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = (date.getDay() + 6) % 7; // 0=Mon
  date.setDate(date.getDate() - day);
  const yearStart = new Date(date.getFullYear(), 0, 1);
  const yearStartDay = (yearStart.getDay() + 6) % 7;
  const firstMon = new Date(yearStart);
  firstMon.setDate(yearStart.getDate() + ((7 - yearStartDay) % 7));
  const diffWeeks = Math.floor((date - firstMon) / (7 * 86400000)) + 1;
  const ww = String(Math.max(1, diffWeeks)).padStart(2, '0');
  return `${date.getFullYear()}-W${ww}`;
}

const DEFAULT_WEEKLY = {
  weekKey: null,
  tasks: {}, // { [taskId]: { progress, target, completedAt } }
  updatedAt: 0,
};

function defaultWeeklyTasks() {
  return {
    add_items: { progress: 0, target: 3, completedAt: 0 },
    add_photo: { progress: 0, target: 1, completedAt: 0 },
    add_grade: { progress: 0, target: 1, completedAt: 0 },
    cloud_sync: { progress: 0, target: 1, completedAt: 0 },
  };
}

function normalizeWeekly(input, now = Date.now()) {
  const raw = input && typeof input === 'object' ? input : {};
  const key = typeof raw.weekKey === 'string' ? raw.weekKey : null;
  const curKey = startOfWeekKey(now);
  const tasksRaw =
    raw.tasks && typeof raw.tasks === 'object' && !Array.isArray(raw.tasks) ? raw.tasks : {};

  const base = defaultWeeklyTasks();
  const tasks = {};
  for (const id of Object.keys(base)) {
    const t = tasksRaw[id] && typeof tasksRaw[id] === 'object' ? tasksRaw[id] : {};
    tasks[id] = {
      progress: Math.max(0, Number(t.progress || 0)),
      target: Math.max(1, Number(base[id].target || 1)),
      completedAt: Math.max(0, Number(t.completedAt || 0)),
    };
  }

  if (key !== curKey) {
    return { ...DEFAULT_WEEKLY, weekKey: curKey, tasks: base, updatedAt: now };
  }

  return {
    ...DEFAULT_WEEKLY,
    weekKey: curKey,
    tasks,
    updatedAt: Number(raw.updatedAt || 0) || now,
  };
}

const DEFAULT_SEASON = {
  seasonId: null, // 'YYYY-Qn'
  xp: 0,
  updatedAt: 0,
};

const DAILY_ACTIVITY_XP_CAP = 300;

const DEFAULT_DAILY_XP = {
  dayKey: null, // 'YYYY-MM-DD'
  earned: 0,
  cap: DAILY_ACTIVITY_XP_CAP,
  updatedAt: 0,
};

function normalizeDailyXp(input, now = Date.now()) {
  const raw = input && typeof input === 'object' ? input : {};
  const curKey = dayKeyFromTs(now);
  const key = typeof raw.dayKey === 'string' ? raw.dayKey : null;
  const cap = Math.max(50, Number(raw.cap || DAILY_ACTIVITY_XP_CAP));
  if (key !== curKey)
    return { ...DEFAULT_DAILY_XP, dayKey: curKey, cap, earned: 0, updatedAt: now };
  return {
    ...DEFAULT_DAILY_XP,
    dayKey: curKey,
    cap,
    earned: Math.max(0, Number(raw.earned || 0)),
    updatedAt: Number(raw.updatedAt || 0) || now,
  };
}

function seasonIdFromTs(ts) {
  const d = new Date(Number(ts || Date.now()));
  const q = Math.floor(d.getMonth() / 3) + 1;
  return `${d.getFullYear()}-Q${q}`;
}

function normalizeSeason(input, now = Date.now()) {
  const raw = input && typeof input === 'object' ? input : {};
  const sid = typeof raw.seasonId === 'string' ? raw.seasonId : null;
  const cur = seasonIdFromTs(now);
  if (sid !== cur) return { ...DEFAULT_SEASON, seasonId: cur, xp: 0, updatedAt: now };
  return {
    ...DEFAULT_SEASON,
    seasonId: cur,
    xp: Math.max(0, Number(raw.xp || 0)),
    updatedAt: Number(raw.updatedAt || 0) || now,
  };
}

export const useAppStore = create((set, get) => ({
  // Core State
  collectionType: null, // 'comics' | 'figures' | 'modelcars'
  view: 'chooseType',
  locked: false,
  hydrated: false,
  uiReady: false,

  // UI State
  menuOpen: false,
  menuPage: 'root',
  searchOpen: false,

  // Gallery Viewer
  galleryViewerOpen: false,
  galleryViewerIndex: 0,
  galleryViewerImages: [],

  // Page Skin
  pageSkin: 'modern', // 'classic' | 'modern'

  // Settings
  settings: {
    showComicRecommendations: true,
    showFigureRecommendations: true,
    showModelCarRecommendations: true,
    showMangaRecommendations: true,
    showCardRecommendations: true,
    leaderboardOptIn: false,
    pinHash: null,
    pinSalt: null,
    lockUntil: 0,
    showRecommendations: true,
  },

  // Recommendations Modal
  showRecommendations: false,
  recommendationData: [],

  // Currency & Exchange Rates
  fx: {
    USDTRY: 40.66,
    EURTRY: 36.59,
    GBPTRY: 46.76,
    updatedAt: 0,
    provider: 'init',
  },
  displayCcy: 'TRY',

  // News
  newsEnabled: true,
  figNewsEnabled: true,
  modelCarsNewsEnabled: true,
  newsAutoTR: true,
  newsTRCache: {},

  // Wishlist
  wishlist: [],
  editingWish: null,

  // Snapshots
  snapshots: [],

  // Badges / XP
  badges: DEFAULT_BADGES_STATE,
  badgeEvents: {}, // { [eventName]: number (ts) }
  badgeToastQueue: [], // [{ badgeId, ts }]

  // Gamification MVP
  mastery: DEFAULT_MASTERY,
  itemMilestones: {}, // { [`${category}:${itemId}`]: { created, firstPhoto, firstGrade, detailBonusAwarded } }
  streak: DEFAULT_STREAK,
  weekly: DEFAULT_WEEKLY,
  season: DEFAULT_SEASON,
  dailyXp: DEFAULT_DAILY_XP,

  // Cloud sync status (UI visibility + conflict hint)
  localDirtyAt: 0,
  cloudStatus: DEFAULT_CLOUD_STATUS,

  // Actions - Core
  setCollectionType: (type) => {
    set({ collectionType: type });
    storage.set('collection.type', type);
  },

  setView: (view) => set({ view }),
  setLocked: (locked) => set({ locked }),
  setHydrated: (hydrated) => set({ hydrated }),
  setUiReady: (ready) => set({ uiReady: !!ready }),

  // Actions - UI
  setMenuOpen: (open) => set({ menuOpen: open }),
  setMenuPage: (page) => set({ menuPage: page }),
  setSearchOpen: (open) => set({ searchOpen: open }),

  closeMenu: () => set({ menuOpen: false, menuPage: 'root' }),

  // Actions - Gallery
  openGallery: (images, index = 0) =>
    set({
      galleryViewerOpen: true,
      galleryViewerImages: images,
      galleryViewerIndex: index,
    }),

  closeGallery: () =>
    set({
      galleryViewerOpen: false,
      galleryViewerImages: [],
      galleryViewerIndex: 0,
    }),

  setGalleryIndex: (index) => set({ galleryViewerIndex: index }),

  // Actions - Page Skin
  setPageSkin: async (skin) => {
    const val = skin === 'classic' ? 'classic' : 'modern';
    set({ pageSkin: val });
    await storage.set('ui.pageSkin', val);
  },

  // Actions - Settings
  setSettings: (settings) => {
    set({ settings });
    storage.set('settings', settings);
    void get().markLocalDirty?.();
  },

  updateSetting: (key, value) => {
    const { settings } = get();
    const newSettings = { ...settings, [key]: value };
    set({ settings: newSettings });
    storage.set('settings', newSettings);
    void get().markLocalDirty?.();
  },

  // Gamification: streak + weekly + season
  recordStreakActivity: async (ts = Date.now()) => {
    const now = Number(ts) || Date.now();
    const today = dayKeyFromTs(now);
    const st = normalizeStreak(get().streak);
    const last = st.lastDayKey;
    if (last === today) return st;

    const yesterday = dayKeyFromTs(now - 86400000);
    const nextCurrent = last === yesterday ? st.current + 1 : 1;
    const next = {
      ...st,
      current: nextCurrent,
      best: Math.max(st.best, nextCurrent),
      lastDayKey: today,
      updatedAt: now,
    };
    set({ streak: next });
    await storage.set('gamification.streak', next);
    return next;
  },

  bumpWeeklyTask: async (taskId, inc = 1, ts = Date.now()) => {
    const now = Number(ts) || Date.now();
    const weekly = normalizeWeekly(get().weekly, now);
    const tasks = weekly.tasks || {};
    const cur = tasks[taskId];
    if (!cur) return weekly;
    if (cur.completedAt) return weekly;

    const nextProgress = Math.min(
      cur.target,
      Math.max(0, Number(cur.progress || 0)) + Math.max(0, Number(inc || 0))
    );
    const done = nextProgress >= cur.target;
    const nextTasks = {
      ...tasks,
      [taskId]: { ...cur, progress: nextProgress, completedAt: done ? now : 0 },
    };
    const next = { ...weekly, tasks: nextTasks, updatedAt: now };
    set({ weekly: next });
    await storage.set('gamification.weekly', next);

    if (done) {
      const reward = taskId === 'add_items' ? 20 : taskId === 'cloud_sync' ? 25 : 15;
      const state = get();
      const daily = normalizeDailyXp(state.dailyXp, now);
      const remaining = Math.max(
        0,
        Number(daily.cap || DAILY_ACTIVITY_XP_CAP) - Number(daily.earned || 0)
      );
      const awarded = Math.max(0, Math.min(Number(reward || 0), remaining));
      const nextDaily = { ...daily, earned: Number(daily.earned || 0) + awarded, updatedAt: now };

      const nextBadges = normalizeBadgesState({
        ...(state.badges || DEFAULT_BADGES_STATE),
        totalXp: Number(state.badges?.totalXp || 0) + awarded,
        updatedAt: now,
      });
      const season = normalizeSeason(state.season, now);
      const nextSeason = { ...season, xp: season.xp + awarded, updatedAt: now };
      set({ badges: nextBadges, season: nextSeason, dailyXp: nextDaily });
      await storage.set('badges.state', nextBadges);
      await storage.set('gamification.season', nextSeason);
      await storage.set('gamification.dailyXp', nextDaily);
    }

    return next;
  },

  // PIN Security (salted SHA-256) — invisible change
  setPin: (pin) => {
    const salt = generateSalt(16);
    const pinHash = hashPinWithSalt(pin, salt);
    const { settings } = get();
    const newSettings = { ...settings, pinHash, pinSalt: salt };
    set({ settings: newSettings });
    storage.set('settings', newSettings);
  },

  clearPin: () => {
    const { settings } = get();
    const newSettings = { ...settings, pinHash: null, pinSalt: null };
    set({ settings: newSettings });
    storage.set('settings', newSettings);
  },

  verifyPin: (pin) => {
    const { settings } = get();
    if (!settings.pinHash || !settings.pinSalt) return false;
    const attemptHash = hashPinWithSalt(pin, settings.pinSalt);
    const ok = attemptHash === settings.pinHash;
    if (ok) {
      set({ locked: false, view: 'library' });
    }
    return ok;
  },

  setLockTimeout: (ms) => {
    const until = Date.now() + Math.max(0, Number(ms || 0));
    const { settings } = get();
    const newSettings = { ...settings, lockUntil: until };
    set({ settings: newSettings, locked: true, view: 'lock' });
    storage.set('settings', newSettings);
  },

  checkLockExpired: () => {
    const { settings } = get();
    if ((settings.lockUntil || 0) > 0 && Date.now() >= settings.lockUntil) {
      const newSettings = { ...settings, lockUntil: 0 };
      set({ settings: newSettings, locked: false });
      storage.set('settings', newSettings);
      return true;
    }
    return false;
  },

  // Actions - Recommendations
  showRecommendationModal: (data) =>
    set({
      showRecommendations: true,
      recommendationData: data,
    }),

  hideRecommendationModal: () =>
    set({
      showRecommendations: false,
      recommendationData: [],
    }),

  // Actions - Currency
  setFx: (fx) => {
    set({ fx });
    storage.set('fx.multi', fx);
    void get().markLocalDirty?.();
  },

  setDisplayCcy: (ccy) => {
    set({ displayCcy: ccy });
    storage.set('ui.ccy.display', ccy);
    void get().markLocalDirty?.();
  },

  // Actions - Cloud sync status
  markLocalDirty: async (ts = Date.now()) => {
    const now = Number(ts) || Date.now();
    set({ localDirtyAt: now });
    await storage.set('cloud.localDirtyAt', now);

    const st = normalizeCloudStatus(get().cloudStatus);
    const lastSyncAt = Number(st.lastSyncAt || 0);
    const remoteUpdatedAt = Number(st.remoteUpdatedAt || 0);
    if (remoteUpdatedAt > lastSyncAt && now > lastSyncAt) {
      const next = { ...st, hasConflict: true };
      set({ cloudStatus: next });
      await storage.set('cloud.status', next);
    }
  },

  clearLocalDirty: async () => {
    set({ localDirtyAt: 0 });
    await storage.set('cloud.localDirtyAt', 0);
    const st = normalizeCloudStatus(get().cloudStatus);
    const next = { ...st, hasConflict: false };
    set({ cloudStatus: next });
    await storage.set('cloud.status', next);
  },

  updateCloudStatus: async (patch) => {
    const cur = normalizeCloudStatus(get().cloudStatus);
    const next = normalizeCloudStatus({ ...cur, ...(patch || {}) });

    const localDirtyAt = Number(get().localDirtyAt || 0);
    const lastSyncAt = Number(next.lastSyncAt || 0);
    const remoteUpdatedAt = Number(next.remoteUpdatedAt || 0);
    const inferredConflict = remoteUpdatedAt > lastSyncAt && localDirtyAt > lastSyncAt;

    const finalNext = { ...next, hasConflict: next.hasConflict || inferredConflict };
    const keys = Object.keys(finalNext);
    const same =
      keys.length === Object.keys(cur).length &&
      keys.every((key) => Object.is(finalNext[key], cur[key]));
    if (same) return cur;
    set({ cloudStatus: finalNext });
    await storage.set('cloud.status', finalNext);
    return finalNext;
  },

  // Actions - Badges / XP
  setBadgesState: async (next) => {
    const normalized = normalizeBadgesState(next);
    set({ badges: normalized });
    await storage.set('badges.state', normalized);
  },

  setBadgeEvents: async (events) => {
    const map = events && typeof events === 'object' && !Array.isArray(events) ? events : {};
    set({ badgeEvents: map });
    await storage.set('badges.events', map);
  },

  recordBadgeEvent: async (name, ts = Date.now()) => {
    const key = String(name || '').trim();
    if (!key) return false;
    const cur = get().badgeEvents || {};
    const next = { ...cur, [key]: Number(ts) || Date.now() };
    set({ badgeEvents: next });
    await storage.set('badges.events', next);
    return true;
  },

  consumeBadgeToast: () => {
    const q = get().badgeToastQueue || [];
    if (!q.length) return null;
    const [first, ...rest] = q;
    set({ badgeToastQueue: rest });
    return first;
  },
  clearBadgeToastQueue: () => {
    set({ badgeToastQueue: [] });
  },

  awardBadge: async (badgeId, ts = Date.now()) => {
    const id = String(badgeId || '').trim();
    if (!id) return false;
    const badge = getBadgeById(id);
    if (!badge) return false;

    const cur = get().badges || DEFAULT_BADGES_STATE;
    const unlocked = cur.unlocked || {};
    if (unlocked[id]) return false;

    const awardedAt = Number(ts) || Date.now();
    const nextUnlocked = { ...unlocked, [id]: awardedAt };
    const nextBadges = normalizeBadgesState({
      ...cur,
      unlocked: nextUnlocked,
      totalXp: (cur.totalXp || 0) + (badge.xp || 0),
      updatedAt: awardedAt,
    });
    set({
      badges: nextBadges,
      badgeToastQueue: [...(get().badgeToastQueue || []), { badgeId: id, ts: awardedAt }],
    });
    await storage.set('badges.state', nextBadges);
    return true;
  },

  evaluateBadges: async (snapshot, options = {}) => {
    const s = snapshot && typeof snapshot === 'object' ? snapshot : {};
    const notify = options?.notify !== false;
    const cur = get().badges || DEFAULT_BADGES_STATE;
    const unlocked = cur.unlocked || {};
    const events = get().badgeEvents || {};

    const comicsCount = Math.max(0, Number(s.comicsCount || 0));
    const figuresCount = Math.max(0, Number(s.figuresCount || 0));
    const modelCarsCount = Math.max(0, Number(s.modelCarsCount || 0));
    const mangaCount = Math.max(0, Number(s.mangaCount || 0));
    const totalCount = comicsCount + figuresCount + modelCarsCount + mangaCount;
    const favoritesCount = Math.max(0, Number(s.favoritesCount || 0));
    const profileComplete = s.profileComplete === true;

    const wants = [];
    if (profileComplete) wants.push('profile_complete');
    if (comicsCount >= 1) wants.push('first_item_comics');
    if (figuresCount >= 1) wants.push('first_item_figures');
    if (modelCarsCount >= 1) wants.push('first_item_modelcars');
    if (mangaCount >= 1) wants.push('first_item_manga');
    if (totalCount >= 10) wants.push('collector_10');
    if (totalCount >= 50) wants.push('collector_50');
    if (totalCount >= 100) wants.push('collector_100');
    if (totalCount >= 250) wants.push('collector_250');
    if (favoritesCount >= 10) wants.push('favorites_10');
    if (favoritesCount >= 50) wants.push('favorites_50');
    if (events.cloud_sync_done) wants.push('cloud_sync_first');
    if (events.export_done) wants.push('export_first');

    const newlyAwarded = [];
    let nextTotalXp = Number(cur.totalXp || 0);
    const nextUnlocked = { ...unlocked };
    const now = Date.now();

    for (const id of wants) {
      if (nextUnlocked[id]) continue;
      const badge = getBadgeById(id);
      if (!badge) continue;
      nextUnlocked[id] = now;
      nextTotalXp += Number(badge.xp || 0);
      newlyAwarded.push(id);
    }

    if (!newlyAwarded.length) return [];

    const nextBadges = normalizeBadgesState({
      ...cur,
      unlocked: nextUnlocked,
      totalXp: nextTotalXp,
      updatedAt: now,
    });

    if (notify) {
      set({
        badges: nextBadges,
        badgeToastQueue: [
          ...(get().badgeToastQueue || []),
          ...newlyAwarded.map((badgeId) => ({ badgeId, ts: now })),
        ],
      });
    } else {
      set({ badges: nextBadges });
    }
    await storage.set('badges.state', nextBadges);
    return newlyAwarded;
  },

  trackItemUpsert: async (category, nextItem, prevItem = null) => {
    const cat =
      category === 'figures' || category === 'modelcars' || category === 'comics'
        ? category
        : 'comics';
    const id = String(nextItem?.id || nextItem?.isbn || '').trim();
    if (!id) return 0;
    const key = `${cat}:${id}`;

    const state = get();
    const curMs = state.itemMilestones?.[key] || {};
    const { totalXp, masteryXp, nextMilestones } = computeXpDeltaForUpsert({
      category: cat,
      prevItem,
      nextItem,
      milestones: curMs,
    });

    const nextAll = { ...(state.itemMilestones || {}), [key]: nextMilestones };

    // Meta gamification (streak + weekly) should track meaningful actions even if XP delta is 0.
    try {
      void get().recordStreakActivity?.();
    } catch {}

    // Weekly task progress heuristics
    try {
      const createdNow = !prevItem && !curMs.created && nextMilestones?.created;
      const photoFirstNow = !curMs.firstPhoto && nextMilestones?.firstPhoto;
      const gradeFirstNow = !curMs.firstGrade && nextMilestones?.firstGrade;
      if (createdNow) void get().bumpWeeklyTask?.('add_items', 1);
      if (photoFirstNow) void get().bumpWeeklyTask?.('add_photo', 1);
      if (gradeFirstNow) void get().bumpWeeklyTask?.('add_grade', 1);
    } catch {}
    const now = Date.now();
    const daily = normalizeDailyXp(state.dailyXp, now);
    const remaining = Math.max(
      0,
      Number(daily.cap || DAILY_ACTIVITY_XP_CAP) - Number(daily.earned || 0)
    );
    const awarded = Math.max(0, Math.min(Number(totalXp || 0), remaining));
    const nextDaily = { ...daily, earned: Number(daily.earned || 0) + awarded, updatedAt: now };

    set({ itemMilestones: nextAll, dailyXp: nextDaily });
    await storage.set('gamification.itemMilestones', nextAll);
    await storage.set('gamification.dailyXp', nextDaily);

    if (!awarded) return 0;

    const nextBadges = normalizeBadgesState({
      ...(state.badges || DEFAULT_BADGES_STATE),
      totalXp: Number(state.badges?.totalXp || 0) + awarded,
      updatedAt: now,
    });

    const mastery = normalizeMastery(state.mastery);
    const masteryAwarded = Math.max(0, Math.min(Number(masteryXp || 0), awarded));
    if (cat === 'comics') mastery.comicsXp += masteryAwarded;
    else if (cat === 'figures') mastery.figuresXp += masteryAwarded;
    else mastery.modelcarsXp += masteryAwarded;
    mastery.updatedAt = now;

    const season = normalizeSeason(state.season, now);
    const nextSeason = { ...season, xp: season.xp + awarded, updatedAt: now };

    set({ badges: nextBadges, mastery, season: nextSeason });
    await storage.set('badges.state', nextBadges);
    await storage.set('gamification.mastery', mastery);
    await storage.set('gamification.season', nextSeason);
    return awarded;
  },

  // Actions - News
  setNewsEnabled: (enabled) => {
    // ✅ FIX: Only accept boolean values
    if (typeof enabled === 'boolean') {
      set({ newsEnabled: enabled });
      storage.set('news.enabled', enabled);
    }
  },

  setFigNewsEnabled: (enabled) => set({ figNewsEnabled: enabled }),

  setModelCarsNewsEnabled: (enabled) => {
    set({ modelCarsNewsEnabled: enabled });
    storage.set('modelcars.news.enabled', enabled);
  },

  setNewsAutoTR: (enabled) => {
    set({ newsAutoTR: enabled });
    storage.set('news.autoTR', enabled);
  },

  setNewsTRCache: (cache) => {
    set({ newsTRCache: cache });
    storage.set('news.tr.cache', cache);
  },

  // Actions - Wishlist
  setWishlist: (wishlist) => {
    set({ wishlist });
    storage.set('wishlist', wishlist);
    void get().markLocalDirty?.();
  },

  addWish: (wish) => {
    const { wishlist } = get();
    // Guard against undefined wish
    if (!wish || typeof wish !== 'object') {
      return;
    }
    // Sanitize wish object to ensure it's JSON-serializable
    const cleanWish = {
      id: wish.id || Date.now().toString(),
      title: String(wish.title || ''),
      description: String(wish.description || ''),
      targetDate: wish.targetDate ? String(wish.targetDate) : null,
      priority: String(wish.priority || 'medium'),
      category: String(wish.category || ''),
      link: String(wish.link || ''),
      price: String(wish.price || ''),
      imageUrl: String(wish.imageUrl || ''),
      completed: Boolean(wish.completed || false),
      type: String(wish.type || 'comic'),
      createdAt: wish.createdAt ? String(wish.createdAt) : new Date().toISOString(),
      updatedAt: wish.updatedAt ? String(wish.updatedAt) : new Date().toISOString(),
    };
    const newWishlist = [...wishlist, cleanWish];
    set({ wishlist: newWishlist });
    storage.set('wishlist', newWishlist);
    void get().markLocalDirty?.();
  },

  updateWish: (id, updates) => {
    const { wishlist } = get();
    // Sanitize updates to ensure they're JSON-serializable
    if (!updates || typeof updates !== 'object') {
      return;
    }
    const cleanUpdates = {};
    cleanUpdates.updatedAt = new Date().toISOString();
    for (const [key, value] of Object.entries(updates)) {
      if (key === 'targetDate' || key === 'createdAt') {
        cleanUpdates[key] = value ? String(value) : null;
      } else if (
        typeof value === 'boolean' ||
        typeof value === 'string' ||
        typeof value === 'number' ||
        value === null
      ) {
        cleanUpdates[key] = value;
      }
    }
    const newWishlist = wishlist.map((item) =>
      item.id === id ? { ...item, ...cleanUpdates } : item
    );
    set({ wishlist: newWishlist });
    storage.set('wishlist', newWishlist);
    void get().markLocalDirty?.();
  },
  deleteWish: (id) => {
    const { wishlist } = get();
    const now = Date.now();
    const newWishlist = wishlist.map((item) =>
      item.id === id ? { ...item, deletedAt: now, updatedAt: now } : item
    );
    set({ wishlist: newWishlist });
    storage.set('wishlist', newWishlist);
    void get().markLocalDirty?.();
  },

  setEditingWish: (wish) => set({ editingWish: wish }),

  // Actions - Snapshots
  setSnapshots: (snapshots) => {
    set({ snapshots });
    storage.set('snapshots', snapshots);
  },

  addSnapshot: (snapshot) => {
    const { snapshots } = get();
    const newSnapshots = [...snapshots, snapshot];
    set({ snapshots: newSnapshots });
    storage.set('snapshots', newSnapshots);
  },

  deleteSnapshot: (id) => {
    const { snapshots } = get();
    const newSnapshots = snapshots.filter((s) => s.id !== id);
    set({ snapshots: newSnapshots });
    storage.set('snapshots', newSnapshots);
  },

  // Hydration
  hydrate: async () => {
    const collectionType = await storage.get('collection.type', null);
    const pageSkin = await storage.get('ui.pageSkin', 'modern');
    const settings = await storage.get('settings', {
      showComicRecommendations: true,
      showFigureRecommendations: true,
      showModelCarRecommendations: true,
      showMangaRecommendations: true,
      showCardRecommendations: true,
      leaderboardOptIn: false,
      pinHash: null,
      pinSalt: null,
      lockUntil: 0,
      showRecommendations: true,
    });
    const fx = await storage.get('fx.multi', null);
    const displayCcy = await storage.get('ui.ccy.display', 'TRY');
    const wishlist = await storage.get('wishlist', []);
    const snapshots = await storage.get('snapshots', []);

    // ✅ FIX: Validate newsEnabled is boolean, default to true if corrupted
    const loadedNewsEnabled = await storage.get('news.enabled', true);
    const newsEnabled = typeof loadedNewsEnabled === 'boolean' ? loadedNewsEnabled : true;

    const newsAutoTR = await storage.get('news.autoTR', true);
    const newsTRCache = await storage.get('news.tr.cache', {});
    const modelCarsNewsEnabled = await storage.get('modelcars.news.enabled', true);
    const badgesRaw = await storage.get('badges.state', null);
    const badgeEventsRaw = await storage.get('badges.events', {});
    const badges = normalizeBadgesState(badgesRaw);
    const badgeEvents =
      badgeEventsRaw && typeof badgeEventsRaw === 'object' && !Array.isArray(badgeEventsRaw)
        ? badgeEventsRaw
        : {};
    const masteryRaw = await storage.get('gamification.mastery', null);
    const itemMilestonesRaw = await storage.get('gamification.itemMilestones', {});
    const mastery = normalizeMastery(masteryRaw);
    const itemMilestones =
      itemMilestonesRaw &&
      typeof itemMilestonesRaw === 'object' &&
      !Array.isArray(itemMilestonesRaw)
        ? itemMilestonesRaw
        : {};

    const streakRaw = await storage.get('gamification.streak', null);
    const weeklyRaw = await storage.get('gamification.weekly', null);
    const seasonRaw = await storage.get('gamification.season', null);
    const dailyXpRaw = await storage.get('gamification.dailyXp', null);
    const streak = normalizeStreak(streakRaw);
    const weekly = normalizeWeekly(weeklyRaw);
    const season = normalizeSeason(seasonRaw);
    const dailyXp = normalizeDailyXp(dailyXpRaw);

    const localDirtyAt = Math.max(0, Number((await storage.get('cloud.localDirtyAt', 0)) || 0));
    const cloudStatusRaw = await storage.get('cloud.status', null);
    const cloudStatus = normalizeCloudStatus(cloudStatusRaw);

    const updates = {
      collectionType,
      pageSkin,
      settings,
      displayCcy,
      wishlist,
      snapshots,
      newsEnabled,
      newsAutoTR,
      newsTRCache,
      modelCarsNewsEnabled,
      badges,
      badgeEvents,
      mastery,
      itemMilestones,
      streak,
      weekly,
      season,
      dailyXp,
      localDirtyAt,
      cloudStatus,
      hydrated: true,
    };

    if (fx) updates.fx = fx;

    // Determine initial view
    if (settings.pinHash) {
      updates.locked = true;
      updates.view = 'lock';
    } else if (collectionType) {
      updates.view =
        collectionType === 'comics'
          ? 'library'
          : collectionType === 'figures'
            ? 'figures_home'
            : 'modelcars_home';
    }

    set(updates);
  },
}));
