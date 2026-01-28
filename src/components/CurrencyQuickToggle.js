// src/components/CurrencyQuickToggle.js
import { Pressable, Text, View } from 'react-native';

const CURRENCIES = ['TRY', 'USD', 'EUR', 'GBP'];

export default function CurrencyQuickToggle({ value, onChange, theme }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 8,
        flexWrap: 'wrap',
        paddingHorizontal: 16,
        paddingBottom: 8,
      }}
    >
      {CURRENCIES.map((c) => (
        <Pressable
          key={c}
          onPress={() => onChange(c)}
          style={({ pressed }) => [
            {
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 999,
              borderWidth: 1,
              borderColor: value === c ? theme.primary : theme.line,
              backgroundColor: value === c ? theme.chip : theme.card,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <Text style={{ color: theme.text, fontWeight: '700' }}>{c}</Text>
        </Pressable>
      ))}
    </View>
  );
}
