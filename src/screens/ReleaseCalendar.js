/* eslint-disable no-unused-vars */
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ReleaseItem from '../components/ReleaseItem';
import {
  formatWeekLabel,
  getCurrentWeek,
  getWeekDateRange,
  getWeeklyReleases,
} from '../services/comicReleaseService';
import { getWeeklyReleasesFromLOCG } from '../services/leagueOfComicGeeksService';
import usePullListStore from '../store/slices/pullListSlice';

const ReleaseCalendar = ({ theme = {} }) => {
  const { t, i18n } = useTranslation();
  // Fallback theme if not provided
  const defaultTheme = {
    bg: '#1a1a1a',
    card: '#2a2a2a',
    text: '#fff',
    sub: '#aaa',
    primary: '#ff6b6b',
    line: '#444',
  };
  const activeTheme = { ...defaultTheme, ...theme };
  const {
    weeklyReleases,
    currentWeek,
    isLoading,
    error,
    setWeeklyReleases,
    setLoading,
    setError,
    getTrackedReleasesForWeek,
  } = usePullListStore();

  const [selectedWeek, setSelectedWeek] = useState(getCurrentWeek());
  const locale = i18n.language?.startsWith('tr') ? 'tr-TR' : 'en-US';

  useEffect(() => {
    loadReleases(selectedWeek);
  }, [selectedWeek]);

  const loadReleases = async (weekString) => {
    try {
      setLoading(true);

      // Try LOCG first, fallback to Comic Vine
      let releases = await getWeeklyReleasesFromLOCG(weekString);

      if (!releases || releases.length === 0) {
        console.log('📅 LOCG unavailable, using Comic Vine fallback...');
        releases = await getWeeklyReleases(weekString);
      }

      // If API returns empty but no error, use demo data
      if (!releases || releases.length === 0) {
        console.log('📅 [ReleaseCalendar] API returned 0 releases, using demo data');
        const demoReleases = [
          {
            id: 'demo-1',
            name: 'Batman #1',
            seriesId: 'cv-1',
            seriesName: 'Batman',
            issueNumber: 1,
            coverDate: new Date().toISOString().split('T')[0],
            releaseDate: new Date().toISOString().split('T')[0],
            coverUrl: null,
            image: null,
            publisher: 'DC Comics',
          },
          {
            id: 'demo-2',
            name: 'Amazing Spider-Man #2',
            seriesId: 'cv-2',
            seriesName: 'Spider-Man',
            issueNumber: 2,
            coverDate: new Date().toISOString().split('T')[0],
            releaseDate: new Date().toISOString().split('T')[0],
            coverUrl: null,
            image: null,
            publisher: 'Marvel',
          },
          {
            id: 'demo-3',
            name: 'Wonder Woman #3',
            seriesId: 'cv-3',
            seriesName: 'Wonder Woman',
            issueNumber: 3,
            coverDate: new Date().toISOString().split('T')[0],
            releaseDate: new Date().toISOString().split('T')[0],
            coverUrl: null,
            image: null,
            publisher: 'DC Comics',
          },
        ];
        setWeeklyReleases(demoReleases, weekString);
      } else {
        setWeeklyReleases(releases, weekString);
      }
    } catch (err) {
      console.error('❌ [ReleaseCalendar] Load error:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const navigateWeek = (direction) => {
    const [year, weekStr] = selectedWeek.split('-W');
    const weekNum = parseInt(weekStr);

    let newYear = parseInt(year);
    let newWeek = weekNum + direction;

    if (newWeek < 1) {
      newYear--;
      newWeek = 52;
    } else if (newWeek > 52) {
      newYear++;
      newWeek = 1;
    }

    setSelectedWeek(`${newYear}-W${String(newWeek).padStart(2, '0')}`);
  };

  const trackedReleases = getTrackedReleasesForWeek();

  const renderHeader = () => {
    const [year, week] = selectedWeek.split('-W');
    const dateRange = getWeekDateRange(parseInt(year), parseInt(week));

    return (
      <View
        style={[
          styles.header,
          { backgroundColor: activeTheme.card, borderBottomColor: activeTheme.line },
        ]}
      >
        <View style={styles.weekNav}>
          <Pressable
            onPress={() => navigateWeek(-1)}
            style={[styles.navButton, { backgroundColor: theme.line }]}
          >
            <Text style={[styles.navText, { color: activeTheme.text }]}>←</Text>
          </Pressable>

          <View style={styles.weekInfo}>
            <Text style={[styles.weekLabel, { color: activeTheme.text }]}>
              {formatWeekLabel(selectedWeek)}
            </Text>
            <Text style={[styles.dateRange, { color: activeTheme.sub }]}>
              {dateRange.start.toLocaleDateString(locale, { month: 'short', day: 'numeric' })}
              {' - '}
              {dateRange.end.toLocaleDateString(locale, { month: 'short', day: 'numeric' })}
            </Text>
          </View>

          <Pressable
            onPress={() => navigateWeek(1)}
            style={[styles.navButton, { backgroundColor: theme.line }]}
          >
            <Text style={[styles.navText, { color: activeTheme.text }]}>→</Text>
          </Pressable>
        </View>

        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {weeklyReleases.length}
            </Text>
            <Text style={[styles.statLabel, { color: activeTheme.sub }]}>
              {t('releaseCalendar.totalReleases')}
            </Text>
          </View>

          <View style={[styles.statDivider, { backgroundColor: activeTheme.line }]} />

          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {trackedReleases.length}
            </Text>
            <Text style={[styles.statLabel, { color: activeTheme.sub }]}>
              {t('releaseCalendar.tracked')}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={[styles.emptyText, { color: activeTheme.sub }]}>
        {error
          ? `${t('common.error')}: ${String(error?.message || error)}`
          : t('releaseCalendar.noReleasesThisWeek')}
      </Text>
    </View>
  );

  const renderItem = ({ item }) => (
    <ReleaseItem release={item} theme={activeTheme} onPress={() => {}} />
  );

  if (isLoading && weeklyReleases.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: activeTheme.bg }]}>
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={activeTheme.primary} />
          <Text style={[styles.loadingText, { color: activeTheme.sub }]}>
            {t('releaseCalendar.loading')}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: activeTheme.bg }]}>
      <FlatList
        data={weeklyReleases}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
  },
  weekNav: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 20,
    fontWeight: '600',
  },
  weekInfo: {
    flex: 1,
    alignItems: 'center',
  },
  weekLabel: {
    fontSize: 18,
    fontWeight: '700',
  },
  dateRange: {
    fontSize: 14,
    marginTop: 2,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 40,
  },
  listContent: {
    paddingVertical: 8,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
});

export default ReleaseCalendar;
