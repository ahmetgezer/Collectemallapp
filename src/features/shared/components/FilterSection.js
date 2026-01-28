import { Text, View } from 'react-native';

export function FilterSection({ title, theme, children }) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text
        style={{
          color: theme.sub,
          fontSize: 12,
          fontWeight: '800',
          marginBottom: 8,
          textTransform: 'uppercase',
        }}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}
