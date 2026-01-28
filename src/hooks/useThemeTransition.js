// src/hooks/useThemeTransition.js - Smooth theme transitions

import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

/**
 * 🎨 useThemeTransition - Smooth color transitions for theme changes
 *
 * Usage:
 * const { animatedBg, animatedText } = useThemeTransition(theme);
 * <Animated.View style={{ backgroundColor: animatedBg }}>
 */
export function useThemeTransition(theme) {
  const bgAnim = useRef(new Animated.Value(0)).current;
  const textAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(bgAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: false, // Color animations can't use native driver
    }).start(() => bgAnim.setValue(0));
  }, [theme.bg]);

  const animatedBg = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.bg, theme.bg],
  });

  const animatedText = textAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.text, theme.text],
  });

  return { animatedBg, animatedText, bgAnim, textAnim };
}

/**
 * 🌓 Theme transition helper
 */
export function interpolateColor(animation, isDark) {
  return animation.interpolate({
    inputRange: [0, 1],
    outputRange: isDark
      ? ['#ffffff', '#0b0d11'] // light to dark
      : ['#0b0d11', '#ffffff'], // dark to light
  });
}
