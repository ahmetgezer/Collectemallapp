// src/components/Chip.js
import { Pressable, Text } from 'react-native';

export default function Chip({ theme, active, onPress, children }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 24,
        borderWidth: 1.5,
        borderColor: active ? theme.primary : theme.line,
        backgroundColor: active ? theme.primary : theme.card,
        opacity: pressed ? 0.7 : 1,
        justifyContent: 'center',
        alignItems: 'center',
      })}
    >
      <Text
        style={{
          color: active ? '#fff' : theme.text,
          fontWeight: active ? '700' : '600',
          fontSize: 13,
        }}
      >
        {children}
      </Text>
    </Pressable>
  );
}

/*
function Chip({ children, theme, active, onPress }) {
  const comp = (
    <View
      style={{
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 999,
        backgroundColor: active ? theme.primary : theme.chip,
      }}
    >
      <Text
        style={{ color: active ? theme.primaryText : theme.text, fontSize: 12 }}
      >
        {children}
      </Text>
    </View>
  );
  return onPress ? <Pressable onPress={onPress}>{comp}</Pressable> : comp;
} */
