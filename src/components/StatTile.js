import React from 'react';
import { View, Text } from 'react-native';
import Feather from '@expo/vector-icons/Feather';

export default function StatTile({ theme, label, value, icon, renderExtra }) {
  const iconName = icon && typeof icon === 'object' ? icon.name : null;
  const iconColor = icon && typeof icon === 'object' ? icon.color : theme.primary;
  return (
    <View
      style={{
        flex: 1,
        borderWidth: 1,
        borderColor: theme.line,
        backgroundColor: theme.card,
        borderRadius: 12,
        padding: 12,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {iconName ? (
        <Feather name={iconName} size={22} color={iconColor} style={{ marginBottom: 6 }} />
      ) : (
        <Text style={{ fontSize: 22, marginBottom: 6 }}>{icon}</Text>
      )}
      <Text style={{ color: theme.text, fontWeight: '800', fontSize: 14 }}>{value}</Text>
      <Text style={{ color: theme.sub, fontSize: 12, marginTop: 2 }}>{label}</Text>
      {renderExtra && <View style={{ marginTop: 6 }}>{renderExtra()}</View>}
    </View>
  );
}
