// src/components/LoadingOverlay.js - Beautiful loading indicator

import { useEffect, useRef } from 'react';
import i18n from '../i18n';
import { ActivityIndicator, Animated, Text } from 'react-native';

/**
 * 🌀 LoadingOverlay - Full screen loading with animation
 *
 * Usage:
 * <LoadingOverlay visible={loading} message="Loading..." />
 */
export default function LoadingOverlay({ visible, message = i18n.t('common.loading'), theme }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
        opacity,
      }}
    >
      <Animated.View
        style={{
          backgroundColor: theme?.card || '#fff',
          borderRadius: 16,
          padding: 24,
          alignItems: 'center',
          minWidth: 200,
          transform: [{ scale }],
        }}
      >
        <ActivityIndicator size="large" color={theme?.primary || '#2563eb'} />
        {message && (
          <Text
            style={{
              marginTop: 16,
              color: theme?.text || '#000',
              fontSize: 16,
              fontWeight: '600',
            }}
          >
            {message}
          </Text>
        )}
      </Animated.View>
    </Animated.View>
  );
}
