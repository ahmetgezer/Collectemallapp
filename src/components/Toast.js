// src/components/Toast.js - Beautiful toast notifications

import { useEffect, useRef } from 'react';
import { Animated, Image, Text, View } from 'react-native';

const infoBubbleIcon = require('../../assets/images/info-bubble.png');

/**
 * Toast - notification toasts
 *
 * Usage:
 * <Toast visible={showToast} message="Success!" type="success" onHide={() => setShowToast(false)} />
 */
export default function Toast({
  visible,
  message,
  type = 'info', // 'success' | 'error' | 'warning' | 'info'
  duration = 3000,
  onHide,
  theme,
  position = 'top', // 'top' | 'bottom'
}) {
  const translateY = useRef(new Animated.Value(position === 'top' ? -100 : 100)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Show animation
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto hide
      const timer = setTimeout(() => {
        hideToast();
      }, duration);

      return () => clearTimeout(timer);
    } else {
      hideToast();
    }
  }, [visible]);

  const hideToast = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: position === 'top' ? -100 : 100,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onHide?.();
    });
  };

  if (!visible && opacity._value === 0) return null;

  const colors = {
    success: { bg: '#22c55e' },
    error: { bg: '#ef4444' },
    warning: { bg: '#f59e0b' },
    info: { bg: theme?.primary || '#2563eb' },
  };

  const config = colors[type] || colors.info;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        [position]: 50,
        left: 16,
        right: 16,
        zIndex: 10000,
        opacity,
        transform: [{ translateY }],
      }}
    >
      <View
        style={{
          backgroundColor: config.bg,
          borderRadius: 12,
          padding: 16,
          flexDirection: 'row',
          alignItems: 'center',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <Image
          source={infoBubbleIcon}
          style={{ width: 22, height: 22, marginRight: 12, tintColor: '#fff' }}
          resizeMode="contain"
        />
        <Text
          style={{
            flex: 1,
            color: '#fff',
            fontSize: 15,
            fontWeight: '600',
          }}
        >
          {message}
        </Text>
      </View>
    </Animated.View>
  );
}
