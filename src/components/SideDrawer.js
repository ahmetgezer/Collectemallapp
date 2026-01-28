import React from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  PanResponder,
  Platform,
  Pressable,
  StatusBar as RNStatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
// eslint-disable-next-line no-unused-vars
const __ensureUsedSideDrawer = [Pressable];

function SideDrawer({ open, onClose, theme, children }) {
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === 'ios' ? insets.bottom || 0 : 0;
  const topPad = Platform.OS === 'android' ? RNStatusBar.currentHeight || 0 : insets.top || 0;

  const drawerW = Math.min(340, Dimensions.get('window').width * 0.86);
  const tx = React.useRef(new Animated.Value(-drawerW)).current;

  React.useEffect(() => {
    Animated.timing(tx, {
      toValue: open ? 0 : -drawerW,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [open, drawerW, tx]);

  const pan = React.useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => open && Math.abs(g.dx) > 8,
      onPanResponderMove: (_, g) => {
        const next = Math.max(-drawerW, Math.min(0, g.dx));
        tx.setValue(next);
      },
      onPanResponderRelease: (_, g) => {
        const shouldClose = g.vx < -0.3 || g.dx < -drawerW * 0.33;
        Animated.timing(tx, {
          toValue: shouldClose ? -drawerW : 0,
          duration: 180,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start(() => {
          if (shouldClose) onClose?.();
        });
      },
    })
  ).current;

  return (
    <>
      <Pressable
        onPress={onClose}
        pointerEvents={open ? 'auto' : 'none'}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          backgroundColor: open ? 'rgba(0,0,0,0.25)' : 'transparent',
          display: open ? 'flex' : 'none',
          zIndex: 10,
        }}
      />

      <Animated.View
        {...pan.panHandlers}
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: drawerW,
          transform: [{ translateX: tx }],
          backgroundColor: theme.card,
          borderRightWidth: 1,
          borderRightColor: theme.line,
          paddingTop: topPad,
          paddingBottom: bottomPad + 12,
          zIndex: 11,
        }}
      >
        {children}
      </Animated.View>
    </>
  );
}

export default SideDrawer;
