import React from 'react';
import { Text, View } from 'react-native';
import AnimatedPressable from './AnimatedPressable';

const Chip = React.memo(function Chip({ children, theme, active, onPress }) {
  const chipStyle = React.useMemo(
    () => ({
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: active ? theme.primary : theme.chip,
    }),
    [active, theme.primary, theme.chip]
  );

  const textStyle = React.useMemo(
    () => ({
      color: active ? theme.primaryText : theme.text,
      fontSize: 12,
    }),
    [active, theme.primaryText, theme.text]
  );

  const content = (
    <View style={chipStyle}>
      <Text style={textStyle}>{children}</Text>
    </View>
  );

  return onPress ? (
    <AnimatedPressable onPress={onPress} scaleValue={0.92} haptic={true}>
      {content}
    </AnimatedPressable>
  ) : (
    content
  );
});

export default Chip;
