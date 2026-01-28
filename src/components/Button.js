import { Text } from 'react-native';
import AnimatedPressable from './AnimatedPressable';

/**
 * Uygulamanın genelinde kullanılan sade buton bileşeni
 * Temalarla uyumlu renkleri destekler.
 * AnimatedPressable ile smooth press animasyonu sağlar.
 */
export default function Button({
  title,
  onPress,
  color,
  textColor,
  style,
  disabled,
  haptic = true,
}) {
  return (
    <AnimatedPressable
      disabled={disabled}
      onPress={onPress}
      haptic={haptic}
      scaleValue={0.96}
      style={[
        {
          backgroundColor: color || '#2563eb',
          borderRadius: 10,
          paddingVertical: 10,
          paddingHorizontal: 16,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <Text
        style={{
          color: textColor || '#fff',
          fontWeight: '700',
          fontSize: 14,
        }}
      >
        {title}
      </Text>
    </AnimatedPressable>
  );
}
