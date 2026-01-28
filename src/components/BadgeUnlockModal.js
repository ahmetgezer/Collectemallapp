import React from 'react';
import { Modal, Pressable, Text, View, Animated, Easing } from 'react-native';
import { useTranslation } from 'react-i18next';

// eslint doesn't count JSX tags as var usage without react plugin
// eslint-disable-next-line no-unused-vars
const __ensureUsedBadgeUnlockModal = [
  React,
  Modal,
  Pressable,
  Text,
  View,
  Animated,
  Easing,
  useTranslation,
];

export default function BadgeUnlockModal({ visible, badge, theme, level, onClose }) {
  const { t, i18n } = useTranslation();
  const langKey = String(i18n.language || '').startsWith('en') ? 'en' : 'tr';

  const scale = React.useRef(new Animated.Value(0.9)).current;
  const opacity = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (!visible) return;
    scale.setValue(0.9);
    opacity.setValue(0);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 160,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.spring(scale, { toValue: 1, friction: 7, tension: 90, useNativeDriver: true }),
    ]).start();
  }, [opacity, scale, visible]);

  React.useEffect(() => {
    if (!visible) return undefined;
    const t = setTimeout(() => onClose?.(), 2200);
    return () => clearTimeout(t);
  }, [onClose, visible]);

  const title = (badge?.title && (badge.title[langKey] || badge.title.en)) || badge?.id || '';
  const xp = Number(badge?.xp || 0);
  const header = t('badges.unlockedTitle');
  const okText = t('badges.unlocked.ok');

  return (
    <Modal visible={!!visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.55)',
          padding: 24,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Animated.View
          style={{
            width: '100%',
            maxWidth: 420,
            borderRadius: 18,
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: theme.card,
            padding: 16,
            opacity,
            transform: [{ scale }],
          }}
        >
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <Text style={{ color: theme.text, fontWeight: '900', fontSize: 16 }}>{header}</Text>
            <Text style={{ color: theme.sub, fontWeight: '900', fontSize: 12 }}>
              {t('badges.unlocked.level', { level: Math.max(1, Number(level || 1)) })}
            </Text>
          </View>

          <View style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center' }}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 18,
                backgroundColor: `${theme.primary}18`,
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 12,
              }}
            >
              <Text style={{ fontSize: 26 }}>{badge?.icon || '🏅'}</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={{ color: theme.text, fontWeight: '900', fontSize: 16 }}
                numberOfLines={2}
              >
                {title}
              </Text>
              <Text style={{ color: theme.sub, marginTop: 4, fontWeight: '900' }}>
                {t('badges.xp', { xp })}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={onClose}
            style={({ pressed }) => ({
              marginTop: 16,
              paddingVertical: 12,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: pressed ? `${theme.primary}cc` : theme.primary,
            })}
          >
            <Text style={{ color: theme.bg, fontWeight: '900' }}>{okText}</Text>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}
