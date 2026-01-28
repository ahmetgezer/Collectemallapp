import React, { useRef } from 'react';
import { PanResponder, View } from 'react-native';

export default function EdgeSwipeCatcher({ onOpen }) {
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: (evt) => evt.nativeEvent.pageX < 20,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return evt.nativeEvent.pageX < 20 && gestureState.dx > 10;
      },
      onPanResponderRelease: (evt, gestureState) => {
        if (gestureState.dx > 50) {
          onOpen?.();
        }
      },
    })
  ).current;

  return (
    <View
      {...panResponder.panHandlers}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 20,
        zIndex: 999,
      }}
    />
  );
}
