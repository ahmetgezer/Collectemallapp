import React from 'react';
import { Pressable, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function ModernButton({ title, icon, color = '#2563eb', onPress, style }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: color,
          borderRadius: 12,
          paddingVertical: 14,
          paddingHorizontal: 24,
          shadowColor: '#000',
          shadowOpacity: 0.15,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
          elevation: 4,
          opacity: pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {icon && (
        <MaterialCommunityIcons name={icon} size={22} color="#fff" style={{ marginRight: 10 }} />
      )}
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>{title}</Text>
    </Pressable>
  );
}
