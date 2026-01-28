// src/utils/animations.js - Animation utilities

import { Animated, Easing } from 'react-native';

/**
 * 🎬 Fade In Animation
 * @param {Animated.Value} animatedValue
 * @param {number} duration - in milliseconds
 * @param {number} toValue - target opacity (default 1)
 */
export const fadeIn = (animatedValue, duration = 300, toValue = 1) => {
  return Animated.timing(animatedValue, {
    toValue,
    duration,
    easing: Easing.out(Easing.ease),
    useNativeDriver: true,
  });
};

/**
 * 🎬 Fade Out Animation
 */
export const fadeOut = (animatedValue, duration = 300) => {
  return Animated.timing(animatedValue, {
    toValue: 0,
    duration,
    easing: Easing.in(Easing.ease),
    useNativeDriver: true,
  });
};

/**
 * 🎬 Scale Animation (Pop effect)
 */
export const scaleIn = (animatedValue) => {
  return Animated.spring(animatedValue, {
    toValue: 1,
    friction: 8,
    tension: 40,
    useNativeDriver: true,
  });
};

/**
 * 🎬 Scale Out
 */
export const scaleOut = (animatedValue) => {
  return Animated.timing(animatedValue, {
    toValue: 0.8,
    duration: 200,
    easing: Easing.in(Easing.ease),
    useNativeDriver: true,
  });
};

/**
 * 🎬 Slide In From Bottom
 */
export const slideInFromBottom = (animatedValue, duration = 350) => {
  return Animated.timing(animatedValue, {
    toValue: 0,
    duration,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: true,
  });
};

/**
 * 🎬 Slide Out To Bottom
 */
export const slideOutToBottom = (animatedValue, duration = 250) => {
  return Animated.timing(animatedValue, {
    toValue: 100,
    duration,
    easing: Easing.in(Easing.cubic),
    useNativeDriver: true,
  });
};

/**
 * 🎬 Slide In From Right
 */
export const slideInFromRight = (animatedValue, duration = 350) => {
  return Animated.timing(animatedValue, {
    toValue: 0,
    duration,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: true,
  });
};

/**
 * 🎬 Slide Out To Right
 */
export const slideOutToRight = (animatedValue, distance = 300, duration = 250) => {
  return Animated.timing(animatedValue, {
    toValue: distance,
    duration,
    easing: Easing.in(Easing.cubic),
    useNativeDriver: true,
  });
};

/**
 * 🎬 Bounce Animation
 */
export const bounce = (animatedValue) => {
  return Animated.sequence([
    Animated.timing(animatedValue, {
      toValue: 1.1,
      duration: 100,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }),
    Animated.spring(animatedValue, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }),
  ]);
};

/**
 * 🎬 Shake Animation (for errors)
 */
export const shake = (animatedValue) => {
  return Animated.sequence([
    Animated.timing(animatedValue, { toValue: 10, duration: 50, useNativeDriver: true }),
    Animated.timing(animatedValue, { toValue: -10, duration: 50, useNativeDriver: true }),
    Animated.timing(animatedValue, { toValue: 10, duration: 50, useNativeDriver: true }),
    Animated.timing(animatedValue, { toValue: -10, duration: 50, useNativeDriver: true }),
    Animated.timing(animatedValue, { toValue: 0, duration: 50, useNativeDriver: true }),
  ]);
};

/**
 * 🎬 Pulse Animation (for attention)
 */
export const pulse = (animatedValue, duration = 1000) => {
  return Animated.loop(
    Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: 1.05,
        duration: duration / 2,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: duration / 2,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    ])
  );
};

/**
 * 🎬 Rotate Animation (360 degrees)
 */
export const rotate360 = (animatedValue, duration = 1000) => {
  return Animated.loop(
    Animated.timing(animatedValue, {
      toValue: 1,
      duration,
      easing: Easing.linear,
      useNativeDriver: true,
    })
  );
};

/**
 * 🎬 Combined Modal Animation (Fade + Scale)
 */
export const showModal = (opacityValue, scaleValue) => {
  opacityValue.setValue(0);
  scaleValue.setValue(0.8);

  return Animated.parallel([fadeIn(opacityValue, 250), scaleIn(scaleValue, 250)]);
};

/**
 * 🎬 Hide Modal Animation
 */
export const hideModal = (opacityValue, scaleValue) => {
  return Animated.parallel([fadeOut(opacityValue, 200), scaleOut(scaleValue, 200)]);
};

/**
 * 🎬 Stagger Animation (for lists)
 * Creates a staggered effect for multiple items
 */
export const staggerAnimation = (animations, staggerDelay = 50) => {
  return Animated.stagger(staggerDelay, animations);
};

/**
 * 🎬 Spring Preset - Bouncy
 */
export const springBouncy = {
  friction: 5,
  tension: 40,
  useNativeDriver: true,
};

/**
 * 🎬 Spring Preset - Smooth
 */
export const springSmooth = {
  friction: 10,
  tension: 40,
  useNativeDriver: true,
};

/**
 * 🎬 Easing Presets
 */
export const easingPresets = {
  smooth: Easing.bezier(0.25, 0.1, 0.25, 1),
  sharp: Easing.bezier(0.4, 0.0, 0.2, 1),
  bounce: Easing.bezier(0.68, -0.55, 0.265, 1.55),
};
