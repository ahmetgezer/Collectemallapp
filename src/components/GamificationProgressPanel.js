import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';

function ProgressBar({ value, theme }) {
  const v = Math.max(0, Math.min(1, Number(value || 0)));
  return (
    <View
      style={{ height: 10, borderRadius: 999, backgroundColor: theme.line, overflow: 'hidden' }}
    >
      <View
        style={{ width: `${Math.round(v * 100)}%`, height: '100%', backgroundColor: theme.primary }}
      />
    </View>
  );
}

export default function GamificationProgressPanel({
  theme,
  langKey = 'tr',
  badges,
  unlockedCount,
  totalCount,
  onOpenBadges,
}) {
  const { t } = useTranslation();
  const level = Math.max(1, Number(badges?.level || 1));
  const totalXp = Math.max(0, Number(badges?.totalXp || 0));
  const xpIntoLevel = Math.max(0, Number(badges?.xpIntoLevel || 0));
  const xpForNext = Math.max(1, Number(badges?.xpForNext || 100));
  const progress = Math.max(0, Math.min(1, Number(badges?.progress || 0)));

  const showBadgeCount =
    Number.isFinite(Number(unlockedCount)) && Number.isFinite(Number(totalCount));

  return (
    <View>
      <View style={{ paddingHorizontal: 14, paddingVertical: 12 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.sub, fontWeight: '900', fontSize: 12 }}>
              {t('gamification.level')}
            </Text>
            <Text style={{ color: theme.text, fontWeight: '900', fontSize: 24 }}>{level}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ color: theme.sub, fontWeight: '900', fontSize: 12 }}>
              {t('badges.unit')}
            </Text>
            <Text style={{ color: theme.text, fontWeight: '900', fontSize: 18 }}>{totalXp}</Text>
          </View>
        </View>

        <View style={{ marginTop: 10 }}>
          <ProgressBar value={progress} theme={theme} />
          <Text style={{ color: theme.sub, marginTop: 6, fontSize: 12, fontWeight: '800' }}>
            {t('badges.progress.xp_into', { cur: xpIntoLevel, total: xpForNext })}
          </Text>
        </View>

        {typeof onOpenBadges === 'function' ? (
          <Pressable
            onPress={onOpenBadges}
            style={({ pressed }) => ({
              marginTop: 10,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: theme.line,
              backgroundColor: pressed ? theme.bg : theme.card,
            })}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Feather name="award" size={16} color={theme.sub} />
              <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '900' }}>
                {t('gamification.badges.label', 'Badges')}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {showBadgeCount ? (
                <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '900' }}>
                  {`${Math.max(0, Number(unlockedCount || 0))}/${Math.max(0, Number(totalCount || 0))}`}
                </Text>
              ) : null}
              <Feather name="chevron-right" size={18} color={theme.sub} />
            </View>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

// eslint doesn't count JSX tags as var usage without react plugin
// eslint-disable-next-line no-unused-vars
const __ensureUsedGamificationProgressPanel = [React, Pressable, Text, View, Feather, ProgressBar];
