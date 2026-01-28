import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import usePullListStore from '../store/slices/pullListSlice';

const ReleaseItem = ({ release, onPress, theme = {} }) => {
  // Fallback theme if not provided
  const defaultTheme = {
    card: '#2a2a2a',
    text: '#fff',
    sub: '#aaa',
    primary: '#ff6b6b',
    line: '#444',
  };
  const activeTheme = { ...defaultTheme, ...theme };

  const { trackedSeries, trackSeries, untrackSeries } = usePullListStore();

  const isTracked = trackedSeries.some((s) => s.id === release.seriesId);

  const handleTrackToggle = () => {
    if (isTracked) {
      untrackSeries(release.seriesId);
    } else {
      trackSeries({
        id: release.seriesId,
        name: release.seriesName,
      });
    }
  };

  return (
    <Pressable
      style={[styles.container, { backgroundColor: activeTheme.card }]}
      onPress={onPress}
      android_ripple={{ color: activeTheme.line }}
    >
      {release.coverUrl || release.image ? (
        <ExpoImage
          source={{ uri: release.coverUrl || release.image }}
          style={styles.cover}
          contentFit="cover"
          onError={() => {
            console.log(`⚠️ Failed to load image for ${release.name}`);
          }}
        />
      ) : (
        <View
          style={[
            styles.cover,
            {
              backgroundColor: activeTheme.primary,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0.7,
            },
          ]}
        >
          <Text style={{ fontSize: 32 }}>📖</Text>
        </View>
      )}

      <View style={styles.content}>
        <Text style={[styles.title, { color: activeTheme.text }]} numberOfLines={2}>
          {release.name}
        </Text>

        <Text style={[styles.series, { color: activeTheme.sub }]} numberOfLines={1}>
          {release.seriesName}
        </Text>

        {release.issueNumber && (
          <Text style={[styles.issue, { color: activeTheme.sub }]}>#{release.issueNumber}</Text>
        )}

        {(release.releaseDate || release.coverDate) && (
          <Text style={[styles.date, { color: activeTheme.sub }]}>
            {new Date(release.releaseDate || release.coverDate).toLocaleDateString('tr-TR')}
          </Text>
        )}
      </View>

      <Pressable
        onPress={handleTrackToggle}
        style={[
          styles.trackButton,
          { backgroundColor: isTracked ? activeTheme.primary : activeTheme.line },
        ]}
      >
        <Text style={[styles.trackText, { color: isTracked ? '#FFF' : activeTheme.sub }]}>
          {isTracked ? '★' : '☆'}
        </Text>
      </Pressable>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 8,
    elevation: 1,
  },
  cover: {
    width: 60,
    height: 90,
    borderRadius: 4,
    marginRight: 12,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  series: {
    fontSize: 14,
    marginBottom: 2,
  },
  issue: {
    fontSize: 13,
    marginBottom: 2,
  },
  date: {
    fontSize: 12,
  },
  trackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  trackText: {
    fontSize: 24,
  },
});

export default ReleaseItem;
