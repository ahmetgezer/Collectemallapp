// src/components/TagsRow.js
import { Text, View } from 'react-native';

export default function TagsRow({ tags = [], theme }) {
  if (!Array.isArray(tags) || tags.length === 0) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
      {tags.map((t, i) => (
        <View
          key={`${t}-${i}`}
          style={{
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: 999,
            backgroundColor: theme.chip,
          }}
        >
          <Text style={{ color: theme.text, fontSize: 12 }}>{t}</Text>
        </View>
      ))}
    </View>
  );
}
