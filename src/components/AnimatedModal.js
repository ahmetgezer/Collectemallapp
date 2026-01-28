// src/components/AnimatedModal.js - Modal with smooth animations

import { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable } from 'react-native';

/**
 * 🎭 AnimatedModal - Modal with fade and scale animations
 *
 * Usage:
 * <AnimatedModal visible={isOpen} onClose={handleClose}>
 *   <YourContent />
 * </AnimatedModal>
 */
export default function AnimatedModal({
  visible,
  onClose,
  children,
  transparent = true,
  animationType = 'none', // We handle animation ourselves
  backdropOpacity = 0.5,
  contentStyle = {},
  ...props
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (visible) {
      // Show animation
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Hide animation
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  return (
    <Modal
      visible={visible}
      transparent={transparent}
      animationType={animationType}
      onRequestClose={onClose}
      {...props}
    >
      <Animated.View
        style={{
          flex: 1,
          backgroundColor: `rgba(0, 0, 0, ${backdropOpacity})`,
          opacity,
        }}
      >
        <Pressable
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}
          onPress={onClose}
        >
          <Pressable onPress={(e) => e.stopPropagation()}>
            <Animated.View
              style={[
                {
                  transform: [{ scale }],
                },
                contentStyle,
              ]}
            >
              {children}
            </Animated.View>
          </Pressable>
        </Pressable>
      </Animated.View>
    </Modal>
  );
}
