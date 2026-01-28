// src/components/AnimatedFlatList.js - FlatList with stagger animations

import { useEffect, useRef } from 'react';
import { Animated, FlatList } from 'react-native';

/**
 * 📜 AnimatedFlatList - FlatList with stagger item animations
 *
 * Usage: Same as FlatList, but items will animate in with stagger effect
 */
export default function AnimatedFlatList({ data, renderItem, ...props }) {
  const scrollY = useRef(new Animated.Value(0)).current;

  const AnimatedItem = ({ item, index }) => {
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(20)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 400,
          delay: index * 50, // Stagger delay
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          delay: index * 50,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();
    }, []);

    return (
      <Animated.View
        style={{
          opacity,
          transform: [{ translateY }],
        }}
      >
        {renderItem({ item, index })}
      </Animated.View>
    );
  };

  return (
    <FlatList
      data={data}
      renderItem={({ item, index }) => <AnimatedItem item={item} index={index} />}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: false,
      })}
      {...props}
    />
  );
}
