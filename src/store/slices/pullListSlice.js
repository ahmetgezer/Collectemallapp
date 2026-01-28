import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Pull List Store - Weekly comic releases tracking
 */
const usePullListStore = create(
  persist(
    (set, get) => ({
      // State
      trackedSeries: [],
      weeklyReleases: [],
      currentWeek: null,
      isLoading: false,
      error: null,

      // Track series
      trackSeries: (series) =>
        set((state) => {
          if (state.trackedSeries.find((s) => s.id === series.id)) {
            return state;
          }
          return {
            trackedSeries: [
              ...state.trackedSeries,
              {
                ...series,
                trackedAt: new Date().toISOString(),
              },
            ],
          };
        }),

      // Untrack series
      untrackSeries: (seriesId) =>
        set((state) => ({
          trackedSeries: state.trackedSeries.filter((s) => s.id !== seriesId),
        })),

      // Set weekly releases
      setWeeklyReleases: (releases, weekString) =>
        set({ weeklyReleases: releases, currentWeek: weekString, error: null }),

      // Set loading
      setLoading: (isLoading) => set({ isLoading }),

      // Set error
      setError: (error) => set({ error: error?.message || String(error), isLoading: false }),

      // Get tracked releases for current week
      getTrackedReleasesForWeek: () => {
        const state = get();
        const trackedIds = new Set(state.trackedSeries.map((s) => s.id));
        return state.weeklyReleases.filter((r) => trackedIds.has(r.seriesId));
      },
    }),
    {
      name: 'pull-list-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        trackedSeries: state.trackedSeries,
      }),
    }
  )
);

export default usePullListStore;
