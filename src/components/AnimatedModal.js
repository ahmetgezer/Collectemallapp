// src/components/AnimatedModal.js - Modal with smooth animations

import { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, View } from 'react-native';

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
        {/* Backdrop close layer */}
        <Pressable
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
          onPress={onClose}
        />

        {/* Content layer (separate from backdrop to avoid event-pooling warnings) */}
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}
          pointerEvents="box-none"
        >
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
        </View>
      </Animated.View>
    </Modal>
  );
}
