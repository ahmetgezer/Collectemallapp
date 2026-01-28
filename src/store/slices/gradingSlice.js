/**
 * Grading Store Slice
 * Manages graded items and grade history
 */

import { create } from 'zustand';
import { storage } from '../../utils/storage';

const GRADING_ITEMS_KEY = 'grading.items';
const GRADING_HISTORY_KEY = 'grading.history';
const GRADING_TIMELINE_KEY = 'grading.timeline';

export const useGradingStore = create((set, get) => ({
  // State
  gradedItems: {}, // { itemId: { grade, standard, certificateNumber, date } }
  gradeHistory: {}, // { itemId: [{ grade, standard, date, source }] }
  gradeTimeline: {}, // { itemId: [{ type, date, meta }] }

  // Actions
  addCertificatePhoto: (itemId, uri) => {
    const id = String(itemId || '').trim();
    const u = String(uri || '').trim();
    if (!id || !u) return;
    set((state) => {
      const current = state.gradedItems[id] || null;
      const nextEntry = {
        ...(current || {
          grade: null,
          standard: 'PSA',
          certificateNumber: null,
          date: new Date().toISOString(),
        }),
        certificatePhotos: Array.isArray(current?.certificatePhotos)
          ? Array.from(new Set([...(current.certificatePhotos || []), u]))
          : [u],
        date: new Date().toISOString(),
      };

      const gradedItems = { ...state.gradedItems, [id]: nextEntry };
      const gradeTimeline = {
        ...(state.gradeTimeline || {}),
        [id]: [
          ...((state.gradeTimeline && state.gradeTimeline[id]) || []),
          { type: 'certificate_photo_added', date: nextEntry.date, meta: { uri: u } },
        ],
      };

      void storage.set(GRADING_ITEMS_KEY, gradedItems);
      void storage.set(GRADING_TIMELINE_KEY, gradeTimeline);

      return { gradedItems, gradeTimeline };
    });
  },

  removeCertificatePhoto: (itemId, uri) => {
    const id = String(itemId || '').trim();
    const u = String(uri || '').trim();
    if (!id || !u) return;
    set((state) => {
      const current = state.gradedItems[id] || null;
      if (!current) return state;
      const photos = Array.isArray(current?.certificatePhotos)
        ? current.certificatePhotos.filter((x) => x !== u)
        : [];
      const nextEntry = { ...current, certificatePhotos: photos, date: new Date().toISOString() };

      const gradedItems = { ...state.gradedItems, [id]: nextEntry };
      const gradeTimeline = {
        ...(state.gradeTimeline || {}),
        [id]: [
          ...((state.gradeTimeline && state.gradeTimeline[id]) || []),
          { type: 'certificate_photo_removed', date: nextEntry.date, meta: { uri: u } },
        ],
      };

      void storage.set(GRADING_ITEMS_KEY, gradedItems);
      void storage.set(GRADING_TIMELINE_KEY, gradeTimeline);

      return { gradedItems, gradeTimeline };
    });
  },
  addGrade: (itemId, grade, standard = 'PSA', certificateNumber = null) => {
    set((state) => {
      const entry = {
        grade,
        standard,
        certificateNumber,
        date: new Date().toISOString(),
        certificatePhotos: Array.isArray(state.gradedItems[itemId]?.certificatePhotos)
          ? state.gradedItems[itemId].certificatePhotos
          : [],
      };

      const gradedItems = {
        ...state.gradedItems,
        [itemId]: entry,
      };

      const gradeHistory = {
        ...state.gradeHistory,
        [itemId]: [...(state.gradeHistory[itemId] || []), { ...entry, source: 'manual' }],
      };

      const gradeTimeline = {
        ...(state.gradeTimeline || {}),
        [itemId]: [
          ...((state.gradeTimeline && state.gradeTimeline[itemId]) || []),
          { type: 'grade_added', date: entry.date, meta: { grade, standard } },
        ],
      };

      void storage.set(GRADING_ITEMS_KEY, gradedItems);
      void storage.set(GRADING_HISTORY_KEY, gradeHistory);
      void storage.set(GRADING_TIMELINE_KEY, gradeTimeline);

      return { gradedItems, gradeHistory, gradeTimeline };
    });
  },

  updateGrade: (itemId, grade, standard = 'PSA', certificateNumber = null) => {
    set((state) => {
      const current = state.gradedItems[itemId];
      if (!current) return state;
      const prevGrade = current?.grade ?? null;

      const entry = {
        ...current,
        grade,
        standard,
        certificateNumber: certificateNumber ?? current.certificateNumber,
        date: new Date().toISOString(),
      };

      const gradedItems = {
        ...state.gradedItems,
        [itemId]: entry,
      };

      const gradeHistory = {
        ...state.gradeHistory,
        [itemId]: [
          ...(state.gradeHistory[itemId] || []),
          {
            grade,
            standard,
            certificateNumber: entry.certificateNumber,
            date: entry.date,
            source: 'manual',
            prevGrade,
          },
        ],
      };

      const gradeTimeline = {
        ...(state.gradeTimeline || {}),
        [itemId]: [
          ...((state.gradeTimeline && state.gradeTimeline[itemId]) || []),
          { type: 'grade_updated', date: entry.date, meta: { prevGrade, grade, standard } },
        ],
      };

      void storage.set(GRADING_ITEMS_KEY, gradedItems);
      void storage.set(GRADING_HISTORY_KEY, gradeHistory);
      void storage.set(GRADING_TIMELINE_KEY, gradeTimeline);

      return { gradedItems, gradeHistory, gradeTimeline };
    });
  },

  removeGrade: (itemId) => {
    set((state) => {
      const gradedItems = { ...state.gradedItems };
      delete gradedItems[itemId];

      const gradeHistory = { ...state.gradeHistory };
      const gradeTimeline = {
        ...(state.gradeTimeline || {}),
        [itemId]: [
          ...((state.gradeTimeline && state.gradeTimeline[itemId]) || []),
          { type: 'grade_removed', date: new Date().toISOString(), meta: {} },
        ],
      };

      void storage.set(GRADING_ITEMS_KEY, gradedItems);
      void storage.set(GRADING_HISTORY_KEY, gradeHistory);
      void storage.set(GRADING_TIMELINE_KEY, gradeTimeline);

      return { gradedItems, gradeHistory, gradeTimeline };
    });
  },

  getGrade: (itemId) => {
    const state = get();
    return state.gradedItems[itemId] || null;
  },

  getGradeHistory: (itemId) => {
    const state = get();
    return state.gradeHistory[itemId] || [];
  },

  getGradeTimeline: (itemId) => {
    const state = get();
    return state.gradeTimeline?.[itemId] || [];
  },

  setGradedItems: (items) => {
    set({ gradedItems: items });
    void storage.set(GRADING_ITEMS_KEY, items || {});
  },

  setGradeHistory: (history) => {
    set({ gradeHistory: history });
    void storage.set(GRADING_HISTORY_KEY, history || {});
  },

  setGradeTimeline: (timeline) => {
    set({ gradeTimeline: timeline });
    void storage.set(GRADING_TIMELINE_KEY, timeline || {});
  },

  hydrate: async () => {
    try {
      const gradedItems = (await storage.get(GRADING_ITEMS_KEY, {})) || {};
      const gradeHistory = (await storage.get(GRADING_HISTORY_KEY, {})) || {};
      const gradeTimeline = (await storage.get(GRADING_TIMELINE_KEY, {})) || {};
      set({ gradedItems, gradeHistory, gradeTimeline });
    } catch (err) {
      console.error('❌ Grading hydrate error:', err);
      set({ gradedItems: {}, gradeHistory: {}, gradeTimeline: {} });
    }
  },

  // Stats
  getGradingStats: () => {
    const state = get();
    const items = Object.values(state.gradedItems);
    if (items.length === 0) return { count: 0, avgGrade: 0, premium: 0 };

    const avgGrade = (items.reduce((sum, i) => sum + (i.grade || 0), 0) / items.length).toFixed(1);
    const premium = items.filter((i) => i.grade >= 8.5).length;

    return {
      count: items.length,
      avgGrade: parseFloat(avgGrade),
      premium,
      distribution: {
        gem: items.filter((i) => i.grade >= 9).length,
        excellent: items.filter((i) => i.grade >= 7.5 && i.grade < 9).length,
        veryGood: items.filter((i) => i.grade >= 5 && i.grade < 7.5).length,
        lower: items.filter((i) => i.grade < 5).length,
      },
    };
  },
}));
