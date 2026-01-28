import { Text } from 'react-native';
import AnimatedPressable from './AnimatedPressable';

const styles = {
  btn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  btnText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
};

export default function Button({ title, onPress, color, textColor, style, disabled }) {
  return (
    <AnimatedPressable
      disabled={disabled}
      onPress={onPress}
      haptic={true}
      style={[
        styles.btn,
        {
          backgroundColor: color ?? '#2563eb',
        },
        style,
      ]}
    >
      <Text style={[styles.btnText, { color: textColor ?? '#ffffff' }]}>{title}</Text>
    </AnimatedPressable>
  );
}
