import { Pressable, StyleSheet, Text } from 'react-native';

export default function CustomButton({ title, onPress, theme }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: theme?.primary || '#2563eb', opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <Text style={[styles.text, { color: theme?.primaryText || '#fff' }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 14,
    fontWeight: '700',
  },
});
