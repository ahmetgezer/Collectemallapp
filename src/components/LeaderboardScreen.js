import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

function Row({ rank, name, xp, theme }) {
  const { t } = useTranslation();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: theme.line,
      }}
    >
      <Text style={{ width: 34, color: theme.sub, fontWeight: '900' }}>{rank}</Text>
      <Text style={{ flex: 1, color: theme.text, fontWeight: '900' }} numberOfLines={1}>
        {name}
      </Text>
      <Text style={{ color: theme.primary, fontWeight: '900' }}>
        {t('badges.xp', { xp: Math.max(0, Number(xp || 0)) })}
      </Text>
    </View>
  );
}

// eslint doesn't count JSX tags as var usage without react plugin
// eslint-disable-next-line no-unused-vars
const __ensureUsedLeaderboardScreen = [
  React,
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
  Feather,
  SafeAreaView,
  Row,
];

export default function LeaderboardScreen({ theme, cloud, onClose }) {
  const { t } = useTranslation();
  const [loading, setLoading] = React.useState(true);
  const [rows, setRows] = React.useState([]);

  React.useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      const data = await cloud?.fetchLeaderboardTop?.(20);
      if (!alive) return;
      setRows(Array.isArray(data) ? data : []);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [cloud]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 6,
          paddingBottom: 10,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Pressable
          onPress={onClose}
          style={({ pressed }) => ({
            width: 42,
            height: 42,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: pressed ? theme.line : theme.card,
            alignItems: 'center',
            justifyContent: 'center',
          })}
        >
          <Feather name="arrow-left" size={18} color={theme.text} />
        </Pressable>

        <Text style={{ color: theme.text, fontWeight: '900', fontSize: 16 }}>
          {t('leaderboard.title', 'Leaderboard')}
        </Text>

        <View style={{ width: 42, height: 42 }} />
      </View>

      <View style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
        <View
          style={{
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: theme.card,
            borderRadius: 16,
            overflow: 'hidden',
          }}
        >
          {loading ? (
            <View style={{ padding: 16, alignItems: 'center' }}>
              <ActivityIndicator />
              <Text style={{ color: theme.sub, marginTop: 8 }}>
                {t('leaderboard.loading', 'Loading…')}
              </Text>
            </View>
          ) : (
            <ScrollView>
              <View style={{ height: 1, backgroundColor: 'transparent' }} />
              {rows.length ? (
                rows.map((r, idx) => (
                  <Row
                    key={r.id || idx}
                    rank={idx + 1}
                    name={(r.id || '').slice(0, 6) ? `User ${String(r.id).slice(0, 6)}` : 'User'}
                    xp={r.totalXp}
                    theme={theme}
                  />
                ))
              ) : (
                <View style={{ padding: 16 }}>
                  <Text style={{ color: theme.sub }}>{t('leaderboard.empty', 'No data yet.')}</Text>
                </View>
              )}
            </ScrollView>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
