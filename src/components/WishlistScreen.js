import React from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';

function WishlistScreen({ theme, wishlist, onAdd, onEdit, onDelete, onToggleComplete }) {
  const { t } = useTranslation();
  const items = Array.isArray(wishlist) ? wishlist : [];

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, padding: 16 }}>
      <Text style={{ fontSize: 22, fontWeight: '700', color: theme.text, marginBottom: 16 }}>
        {t('wishlist.title')}
      </Text>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View
            style={{
              backgroundColor: theme.card,
              borderRadius: 10,
              padding: 12,
              marginBottom: 10,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={{ color: theme.text, fontWeight: '600', fontSize: 16 }}>
                {item.title || item.name || t('common.unnamed')}
              </Text>
              {!!item.notes && <Text style={{ color: theme.sub, fontSize: 12 }}>{item.notes}</Text>}
            </View>
            <Pressable onPress={() => onToggleComplete(item.id)} style={{ padding: 6 }}>
              <Feather
                name={item.completed ? 'check-circle' : 'circle'}
                size={18}
                color={item.completed ? theme.success : theme.sub}
              />
            </Pressable>
            <Pressable onPress={() => onEdit(item)} style={{ marginLeft: 12 }}>
              <Text style={{ color: theme.primary, fontWeight: '700' }}>{t('common.edit')}</Text>
            </Pressable>
            <Pressable onPress={() => onDelete(item.id)} style={{ marginLeft: 12 }}>
              <Text style={{ color: theme.danger, fontWeight: '700' }}>{t('common.delete')}</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={{ alignItems: 'center', marginTop: 32 }}>
            <Feather name="heart" size={42} color={theme.sub} style={{ marginBottom: 10 }} />
            <Text style={{ color: theme.sub, textAlign: 'center' }}>{t('wishlist.empty')}</Text>
          </View>
        )}
      />
      <Pressable
        onPress={onAdd}
        style={{
          backgroundColor: theme.primary,
          borderRadius: 10,
          padding: 14,
          alignItems: 'center',
          marginTop: 16,
        }}
      >
        <Text style={{ color: theme.primaryText, fontWeight: '700', fontSize: 16 }}>
          {t('wishlist.add')}
        </Text>
      </Pressable>
    </View>
  );
}

export default WishlistScreen;
