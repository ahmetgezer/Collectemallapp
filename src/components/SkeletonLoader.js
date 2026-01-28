// src/components/SkeletonLoader.js - Skeleton loading placeholders

import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';

/**
 * 💀 SkeletonLoader - Beautiful loading placeholders
 *
 * Usage:
 * <SkeletonLoader width={200} height={20} borderRadius={8} theme={theme} />
 */
export default function SkeletonLoader({
  width = '100%',
  height = 20,
  borderRadius = 4,
  theme,
  style = {},
}) {
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const opacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: theme?.line || '#e5e7eb',
          opacity,
        },
        style,
      ]}
    />
  );
}

/**
 * 📰 Card Skeleton - For list items
 */
export function CardSkeleton({ theme }) {
  return (
    <View
      style={{
        padding: 12,
        borderRadius: 12,
        backgroundColor: theme.card,
        borderWidth: 1,
        borderColor: theme.line,
        marginBottom: 12,
      }}
    >
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {/* Cover */}
        <SkeletonLoader width={72} height={108} borderRadius={8} theme={theme} />

        {/* Content */}
        <View style={{ flex: 1, gap: 8 }}>
          <SkeletonLoader width="80%" height={16} borderRadius={4} theme={theme} />
          <SkeletonLoader width="60%" height={12} borderRadius={4} theme={theme} />
          <View style={{ flexDirection: 'row', gap: 4, marginTop: 4 }}>
            <SkeletonLoader width={60} height={24} borderRadius={12} theme={theme} />
            <SkeletonLoader width={50} height={24} borderRadius={12} theme={theme} />
          </View>
        </View>
      </View>
    </View>
  );
}

/**
 * 🖼️ Grid Skeleton - For grid items
 */
export function GridSkeleton({ theme }) {
  return (
    <View
      style={{
        flex: 1,
        borderRadius: 12,
        backgroundColor: theme.card,
        borderWidth: 1,
        borderColor: theme.line,
        padding: 8,
      }}
    >
      <SkeletonLoader width="100%" height={120} borderRadius={8} theme={theme} />
      <SkeletonLoader
        width="90%"
        height={14}
        borderRadius={4}
        theme={theme}
        style={{ marginTop: 8 }}
      />
      <SkeletonLoader
        width="70%"
        height={12}
        borderRadius={4}
        theme={theme}
        style={{ marginTop: 4 }}
      />
    </View>
  );
}

/**
 * 📋 List Skeleton Loader - Multiple cards
 */
export function ListSkeletonLoader({ count = 5, theme }) {
  return (
    <View style={{ padding: 16 }}>
      {Array.from({ length: count }).map((_, index) => (
        <CardSkeleton key={index} theme={theme} />
      ))}
    </View>
  );
}
