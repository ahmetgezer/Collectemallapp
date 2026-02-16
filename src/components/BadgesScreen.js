import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BADGE_CATALOG } from '../badges/badgeCatalog';
import GamificationProgressPanel from './GamificationProgressPanel';

function Section({ title, children, theme }) {
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '900', marginBottom: 8 }}>
        {title}
      </Text>
      <View
        style={{
          borderWidth: 1,
          borderColor: theme.line,
          backgroundColor: theme.card,
          borderRadius: 16,
          overflow: 'hidden',
        }}
      >
        {children}
      </View>
    </View>
  );
}

function BadgeRow({ badge, unlockedAt, progressText, theme, langKey }) {
  const { t } = useTranslation();
  const isUnlocked = !!unlockedAt;
  const title = (badge?.title && (badge.title[langKey] || badge.title.en)) || badge?.id;
  const desc = (badge?.desc && (badge.desc[langKey] || badge.desc.en)) || '';
  const rarity = String(badge?.rarity || 'common').toLowerCase();

  const rarityLabel =
    rarity === 'legendary'
      ? t('badges.rarity.legendary')
      : rarity === 'epic'
        ? t('badges.rarity.epic')
        : rarity === 'rare'
          ? t('badges.rarity.rare')
          : t('badges.rarity.common');

  const rarityColor =
    rarity === 'legendary'
      ? (theme.danger ?? '#f97316')
      : rarity === 'epic'
        ? '#8b5cf6'
        : rarity === 'rare'
          ? '#3b82f6'
          : theme.sub;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: theme.line,
        opacity: isUnlocked ? 1 : 0.6,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 14,
          backgroundColor: `${theme.primary}18`,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
        }}
      >
        <Text style={{ fontSize: 18 }}>{badge?.icon || '🏅'}</Text>
      </View>

      <View style={{ flex: 1 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <Text style={{ color: theme.text, fontWeight: '900', flex: 1 }} numberOfLines={1}>
            {title}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View
              style={{
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 999,
                backgroundColor: `${rarityColor}22`,
                borderWidth: 1,
                borderColor: `${rarityColor}55`,
              }}
            >
              <Text style={{ color: rarityColor, fontWeight: '900', fontSize: 11 }}>
                {rarityLabel}
              </Text>
            </View>
            <Text style={{ color: theme.sub, fontWeight: '900', fontSize: 12 }}>
              {t('badges.xp', { xp: badge?.xp || 0 })}
            </Text>
          </View>
        </View>

        {!!desc && <Text style={{ color: theme.sub, marginTop: 2, fontSize: 12 }}>{desc}</Text>}

        {!isUnlocked ? (
          <Text style={{ color: theme.sub, marginTop: 4, fontSize: 11, fontWeight: '800' }}>
            {progressText || t('badges.locked')}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

function computeBadgeProgressText({ badgeId, snapshot, langKey }) {
  const s = snapshot && typeof snapshot === 'object' ? snapshot : {};

  const comics = Math.max(0, Number(s.comicsCount || 0));
  const figures = Math.max(0, Number(s.figuresCount || 0));
  const cars = Math.max(0, Number(s.modelCarsCount || 0));
  const manga = Math.max(0, Number(s.mangaCount || 0));
  const total = comics + figures + cars + manga;
  const favs = Math.max(0, Number(s.favoritesCount || 0));

  switch (badgeId) {
    case 'profile_complete':
      return s.profileComplete
        ? i18n.t('badges.progress.completed')
        : i18n.t('badges.progress.profile_incomplete');
    case 'first_item_comics':
      return i18n.t('badges.progress.comics', { cur: Math.min(comics, 1), target: 1 });
    case 'first_item_figures':
      return i18n.t('badges.progress.figures', { cur: Math.min(figures, 1), target: 1 });
    case 'first_item_modelcars':
      return i18n.t('badges.progress.model_cars', { cur: Math.min(cars, 1), target: 1 });
    case 'first_item_manga':
      return i18n.t('badges.progress.manga', { cur: Math.min(manga, 1), target: 1 });
    case 'collector_10':
      return i18n.t('badges.progress.collection', { cur: Math.min(total, 10), target: 10 });
    case 'collector_50':
      return i18n.t('badges.progress.collection', { cur: Math.min(total, 50), target: 50 });
    case 'collector_100':
      return i18n.t('badges.progress.collection', { cur: Math.min(total, 100), target: 100 });
    case 'collector_250':
      return i18n.t('badges.progress.collection', { cur: Math.min(total, 250), target: 250 });
    case 'favorites_10':
      return i18n.t('badges.progress.favorites', { cur: Math.min(favs, 10), target: 10 });
    case 'favorites_50':
      return i18n.t('badges.progress.favorites', { cur: Math.min(favs, 50), target: 50 });
    case 'cloud_sync_first':
      return s.cloudSyncDone
        ? i18n.t('badges.progress.completed')
        : i18n.t('badges.progress.sync_to_cloud');
    case 'export_first':
      return s.exportDone
        ? i18n.t('badges.progress.completed')
        : i18n.t('badges.progress.export_data');
    default:
      return null;
  }
}

function computeSeasonLevel(totalXp) {
  const xp = Math.max(0, Number(totalXp || 0));
  let level = 1;
  let remaining = xp;
  let nextCost = 200;
  while (remaining >= nextCost) {
    remaining -= nextCost;
    level += 1;
    nextCost = 200 + (level - 1) * 60;
    if (level > 200) break;
  }
  const progress = nextCost > 0 ? remaining / nextCost : 0;
  return { level, xpIntoLevel: remaining, xpForNext: nextCost, progress };
}

function WeeklyRow({ title, progress, target, done, theme }) {
  const safeTarget = Math.max(1, Number(target || 1));
  const safeProgress = Math.max(0, Number(progress || 0));
  const pct = Math.max(0, Math.min(1, safeTarget ? safeProgress / safeTarget : 0));
  return (
    <View
      style={{
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: theme.line,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <Text style={{ color: theme.text, fontWeight: '900' }} numberOfLines={1}>
          {title}
        </Text>
        <Text style={{ color: done ? theme.primary : theme.sub, fontWeight: '900', fontSize: 12 }}>
          {`${Math.min(safeProgress, safeTarget)}/${safeTarget}`}
        </Text>
      </View>
      <View
        style={{
          height: 6,
          backgroundColor: theme.line,
          borderRadius: 999,
          marginTop: 8,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            height: '100%',
            width: `${pct * 100}%`,
            backgroundColor: done ? theme.primary : theme.sub,
          }}
        />
      </View>
    </View>
  );
}

// eslint doesn't count JSX tags as var usage without react plugin
// eslint-disable-next-line no-unused-vars
const __ensureUsedBadgesScreen = [
  React,
  Pressable,
  ScrollView,
  Text,
  View,
  Feather,
  SafeAreaView,
  GamificationProgressPanel,
  Section,
  BadgeRow,
  WeeklyRow,
];

export default function BadgesScreen({
  theme,
  badges,
  streak,
  weekly,
  season,
  dailyXp,
  snapshot,
  onOpenLeaderboard,
  onClose,
}) {
  const { t, i18n } = useTranslation();
  const langKey = String(i18n.language || '').startsWith('en') ? 'en' : 'tr';

  const unlocked = badges?.unlocked && typeof badges.unlocked === 'object' ? badges.unlocked : {};
  const unlockedCount = Object.keys(unlocked).length;
  const totalCount = BADGE_CATALOG.length;

  const rows = React.useMemo(() => {
    const list = BADGE_CATALOG.map((b) => b);
    list.sort((a, b) => {
      const ua = unlocked[a.id] ? 1 : 0;
      const ub = unlocked[b.id] ? 1 : 0;
      if (ua !== ub) return ub - ua;
      const ca = String(a.category || '');
      const cb = String(b.category || '');
      if (ca !== cb) return ca.localeCompare(cb);
      const ta = (a.title && (a.title[langKey] || a.title.en)) || a.id;
      const tb = (b.title && (b.title[langKey] || b.title.en)) || b.id;
      return String(ta).localeCompare(String(tb));
    });
    return list;
  }, [langKey, unlocked, badges?.updatedAt]);

  const [categoryFilter, setCategoryFilter] = React.useState('all');
  const categories = React.useMemo(() => {
    const set = new Set(['all']);
    BADGE_CATALOG.forEach((b) => {
      if (b?.category) set.add(String(b.category));
    });
    return Array.from(set);
  }, []);

  const filteredRows = React.useMemo(() => {
    if (categoryFilter === 'all') return rows;
    return rows.filter((b) => String(b.category || '') === categoryFilter);
  }, [categoryFilter, rows]);

  const categoryLabel = React.useCallback(
    (cat) => {
      const c = String(cat || '');
      if (c === 'all') return i18n.t('badges.categories.all');
      if (c === 'profile') return i18n.t('badges.categories.profile');
      if (c === 'collection') return i18n.t('badges.categories.collection');
      if (c === 'engagement') return i18n.t('badges.categories.engagement');
      if (c === 'cloud') return i18n.t('badges.categories.cloud');
      if (c === 'data') return i18n.t('badges.categories.data');
      return c;
    },
    [langKey]
  );

  const daily = dailyXp && typeof dailyXp === 'object' ? dailyXp : {};
  const dailyEarned = Math.max(0, Number(daily.earned || 0));
  const dailyCap = Math.max(0, Number(daily.cap || 0));
  const dailyRemaining = Math.max(0, dailyCap - dailyEarned);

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
          {t('badges.title')}
        </Text>

        <Pressable
          onPress={onOpenLeaderboard}
          disabled={!onOpenLeaderboard}
          style={({ pressed }) => ({
            width: 42,
            height: 42,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: pressed ? theme.line : theme.card,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: onOpenLeaderboard ? 1 : 0.4,
          })}
        >
          <Feather name="award" size={18} color={theme.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}>
        <View
          style={{
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: theme.card,
            borderRadius: 18,
          }}
        >
          <GamificationProgressPanel
            theme={theme}
            langKey={langKey}
            badges={badges}
            unlockedCount={unlockedCount}
            totalCount={totalCount}
            onOpenBadges={null}
          />
        </View>

        <Section title={t('badges.progress.title')} theme={theme}>
          <View style={{ height: 1, backgroundColor: 'transparent' }} />

          <View
            style={{
              paddingHorizontal: 14,
              paddingVertical: 12,
              borderTopWidth: 1,
              borderTopColor: theme.line,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '900' }}>
                {t('badges.dailyXp.title')}
              </Text>
              <Text
                style={{
                  color: dailyCap && dailyEarned >= dailyCap ? theme.sub : theme.primary,
                  fontWeight: '900',
                }}
              >
                {dailyCap ? `${dailyEarned}/${dailyCap}` : `${dailyEarned}`}
              </Text>
            </View>
            {dailyCap ? (
              <Text style={{ color: theme.sub, marginTop: 4, fontSize: 12 }}>
                {t('badges.dailyXp.remaining', { remaining: dailyRemaining })}
              </Text>
            ) : null}
          </View>

          <View
            style={{
              paddingHorizontal: 14,
              paddingVertical: 12,
              borderTopWidth: 1,
              borderTopColor: theme.line,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '900' }}>
                {t('badges.streak.title')}
              </Text>
              <Text style={{ color: theme.primary, fontWeight: '900' }}>
                {`${Math.max(0, Number(streak?.current || 0))} ${t('badges.streak.unit')}`}
              </Text>
            </View>
            <Text style={{ color: theme.sub, marginTop: 4, fontSize: 12 }}>
              {t('badges.streak.best', { best: Math.max(0, Number(streak?.best || 0)) })}
            </Text>
          </View>

          {(() => {
            const wk = weekly && typeof weekly === 'object' ? weekly : {};
            const tasks = wk.tasks && typeof wk.tasks === 'object' ? wk.tasks : {};
            const labels = {
              add_items: t('badges.weekly.add_items'),
              add_photo: t('badges.weekly.add_photo'),
              add_grade: t('badges.weekly.add_grade'),
              cloud_sync: t('badges.weekly.cloud_sync'),
            };
            return (
              <>
                <Text
                  style={{
                    color: theme.sub,
                    fontSize: 12,
                    fontWeight: '900',
                    marginTop: 10,
                    marginBottom: 8,
                    paddingHorizontal: 14,
                  }}
                >
                  {t('badges.weeklyTasks.title', { weekKey: wk.weekKey || '-' })}
                </Text>
                <WeeklyRow
                  title={labels.add_items}
                  progress={Number(tasks.add_items?.progress || 0)}
                  target={Number(tasks.add_items?.target || 3)}
                  done={!!tasks.add_items?.completedAt}
                  theme={theme}
                />
                <WeeklyRow
                  title={labels.add_photo}
                  progress={Number(tasks.add_photo?.progress || 0)}
                  target={Number(tasks.add_photo?.target || 1)}
                  done={!!tasks.add_photo?.completedAt}
                  theme={theme}
                />
                <WeeklyRow
                  title={labels.add_grade}
                  progress={Number(tasks.add_grade?.progress || 0)}
                  target={Number(tasks.add_grade?.target || 1)}
                  done={!!tasks.add_grade?.completedAt}
                  theme={theme}
                />
                <WeeklyRow
                  title={labels.cloud_sync}
                  progress={Number(tasks.cloud_sync?.progress || 0)}
                  target={Number(tasks.cloud_sync?.target || 1)}
                  done={!!tasks.cloud_sync?.completedAt}
                  theme={theme}
                />
              </>
            );
          })()}

          <View
            style={{
              paddingHorizontal: 14,
              paddingVertical: 12,
              borderTopWidth: 1,
              borderTopColor: theme.line,
            }}
          >
            {(() => {
              const s = season && typeof season === 'object' ? season : {};
              const xp = Math.max(0, Number(s.xp || 0));
              const lv = computeSeasonLevel(xp);
              return (
                <>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <Text style={{ color: theme.text, fontWeight: '900' }}>
                      {t('badges.season.title', { id: s.seasonId || '' })}
                    </Text>
                    <Text
                      style={{ color: theme.primary, fontWeight: '900' }}
                    >{`Lv ${lv.level} · ${xp} XP`}</Text>
                  </View>
                  <View
                    style={{
                      height: 6,
                      backgroundColor: theme.line,
                      borderRadius: 999,
                      marginTop: 10,
                      overflow: 'hidden',
                    }}
                  >
                    <View
                      style={{
                        height: '100%',
                        width: `${Math.max(0, Math.min(1, lv.progress)) * 100}%`,
                        backgroundColor: theme.primary,
                      }}
                    />
                  </View>
                  <Text
                    style={{ color: theme.sub, marginTop: 6, fontSize: 12 }}
                  >{`${lv.xpIntoLevel}/${lv.xpForNext} XP`}</Text>
                </>
              );
            })()}
          </View>
        </Section>

        <Section title={t('badges.all')} theme={theme}>
          <View style={{ height: 1, backgroundColor: 'transparent' }} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ paddingHorizontal: 10, paddingVertical: 10 }}
            contentContainerStyle={{ paddingRight: 10 }}
          >
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {categories.map((cat) => {
                const selected = categoryFilter === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategoryFilter(cat)}
                    style={({ pressed }) => ({
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 999,
                      borderWidth: 1,
                      borderColor: selected ? theme.primary : theme.line,
                      backgroundColor: selected ? `${theme.primary}18` : theme.card,
                      opacity: pressed ? 0.85 : 1,
                    })}
                  >
                    <Text
                      style={{
                        color: selected ? theme.primary : theme.text,
                        fontWeight: '900',
                        fontSize: 12,
                      }}
                    >
                      {categoryLabel(cat)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          {filteredRows.map((badge) => (
            <BadgeRow
              key={badge.id}
              badge={badge}
              unlockedAt={unlocked[badge.id]}
              progressText={computeBadgeProgressText({ badgeId: badge.id, snapshot, langKey })}
              theme={theme}
              langKey={langKey}
            />
          ))}
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}
