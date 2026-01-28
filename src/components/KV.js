import React from 'react';
import { View, Text } from 'react-native';

export default function KV({ k, v, theme }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '800' }}>{k}</Text>
      <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}>{v}</Text>
    </View>
  );
}
