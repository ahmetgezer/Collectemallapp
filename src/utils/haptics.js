// src/utils/haptics.js - Haptic feedback utilities

import { Platform, Vibration } from 'react-native';

/**
 * 📳 Haptic Feedback Utilities
 * Provides consistent haptic feedback across iOS and Android
 */

/**
 * Light impact - for button presses
 */
export const lightImpact = () => {
  if (Platform.OS === 'ios') {
    try {
      const ReactNativeHapticFeedback = require('react-native-haptic-feedback');
      ReactNativeHapticFeedback?.trigger?.('impactLight');
    } catch {
      Vibration.vibrate(10);
    }
  } else {
    Vibration.vibrate(10);
  }
};

/**
 * Medium impact - for toggles and selections
 */
export const mediumImpact = () => {
  if (Platform.OS === 'ios') {
    try {
      const ReactNativeHapticFeedback = require('react-native-haptic-feedback');
      ReactNativeHapticFeedback?.trigger?.('impactMedium');
    } catch {
      Vibration.vibrate(20);
    }
  } else {
    Vibration.vibrate(20);
  }
};

/**
 * Heavy impact - for important actions
 */
export const heavyImpact = () => {
  if (Platform.OS === 'ios') {
    try {
      const ReactNativeHapticFeedback = require('react-native-haptic-feedback');
      ReactNativeHapticFeedback?.trigger?.('impactHeavy');
    } catch {
      Vibration.vibrate(30);
    }
  } else {
    Vibration.vibrate(30);
  }
};

/**
 * Success haptic - for successful operations
 */
export const success = () => {
  if (Platform.OS === 'ios') {
    try {
      const ReactNativeHapticFeedback = require('react-native-haptic-feedback');
      ReactNativeHapticFeedback?.trigger?.('notificationSuccess');
    } catch {
      Vibration.vibrate([0, 10, 50, 10]);
    }
  } else {
    Vibration.vibrate([0, 10, 50, 10]);
  }
};

/**
 * Warning haptic
 */
export const warning = () => {
  if (Platform.OS === 'ios') {
    try {
      const ReactNativeHapticFeedback = require('react-native-haptic-feedback');
      ReactNativeHapticFeedback?.trigger?.('notificationWarning');
    } catch {
      Vibration.vibrate([0, 15, 30, 15]);
    }
  } else {
    Vibration.vibrate([0, 15, 30, 15]);
  }
};

/**
 * Error haptic
 */
export const error = () => {
  if (Platform.OS === 'ios') {
    try {
      const ReactNativeHapticFeedback = require('react-native-haptic-feedback');
      ReactNativeHapticFeedback?.trigger?.('notificationError');
    } catch {
      Vibration.vibrate([0, 20, 50, 20, 50, 20]);
    }
  } else {
    Vibration.vibrate([0, 20, 50, 20, 50, 20]);
  }
};

/**
 * Selection haptic - for picker/selector changes
 */
export const selection = () => {
  if (Platform.OS === 'ios') {
    try {
      const ReactNativeHapticFeedback = require('react-native-haptic-feedback');
      ReactNativeHapticFeedback?.trigger?.('selection');
    } catch {
      Vibration.vibrate(5);
    }
  } else {
    Vibration.vibrate(5);
  }
};
