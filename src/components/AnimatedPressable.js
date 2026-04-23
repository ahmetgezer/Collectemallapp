// src/components/AnimatedPressable.js - Pressable with built-in animations

import React, { useRef } from 'react';
import { Animated, Pressable, Text } from 'react-native';

/**
 * 🎯 AnimatedPressable - Pressable with scale animation feedback
 *
 * Usage:
 * <AnimatedPressable onPress={handlePress} style={styles.button}>
 *   <Text>Click Me</Text>
 * </AnimatedPressable>
 */
export default function AnimatedPressable({
  children,
  onPress,
  onPressIn,
  onPressOut,
  style,
  disabled = false,
  scaleValue = 0.95,
  duration = 100,
  haptic = false,
  ...props
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const persistSyntheticEvent = (event) => {
    if (event && typeof event.persist === 'function') {
      event.persist();
    }
    return event;
  };

  const normalizedChildren = React.useMemo(
    () =>
      React.Children.map(children, (child) => {
        if (typeof child === 'string' || typeof child === 'number') {
          return <Text>{child}</Text>;
        }
        return child;
      }),
    [children]
  );

  const handlePressIn = (e) => {
    const event = persistSyntheticEvent(e);
    Animated.spring(scaleAnim, {
      toValue: scaleValue,
      friction: 3,
      useNativeDriver: true,
    }).start();

    // Haptic feedback (iOS/Android)
    if (haptic && !disabled) {
      try {
        const { Vibration } = require('react-native');
        Vibration.vibrate(10); // Very short haptic
      } catch {}
    }

    onPressIn?.(event);
  };

  const handlePressOut = (e) => {
    const event = persistSyntheticEvent(e);
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      useNativeDriver: true,
    }).start();

    onPressOut?.(event);
  };

  const handlePress = (e) => {
    const event = persistSyntheticEvent(e);
    onPress?.(event);
  };

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      {...props}
    >
      <Animated.View
        style={[
          style,
          {
            transform: [{ scale: scaleAnim }],
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        {normalizedChildren}
      </Animated.View>
    </Pressable>
  );
}
