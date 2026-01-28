import React, { useState } from 'react';
import { View, Text, FlatList, TextInput, Pressable, SafeAreaView, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import CollectionCard from '../components/CollectionCard';
import Feather from '@expo/vector-icons/Feather';

export default function ModernCollectionScreen({ collection, theme, onSelect }) {
  const [search, setSearch] = useState('');
  const [filterFav, setFilterFav] = useState(false);
  const { t } = useTranslation();

  // Filtrelenmiş koleksiyon
  const filtered = collection.filter((item) => {
    if (filterFav && !item.isFavorite) return false;
    if (search && !item.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Arama ve filtre barı */}
      <View style={styles.topBar}>
        <View style={styles.searchWrap}>
          <Feather name="search" size={18} color={theme.sub} style={{ marginRight: 8 }} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={t('common.searchPlaceholder')}
            placeholderTextColor={theme.sub}
            style={[styles.searchInput, { color: theme.text }]}
          />
        </View>
        <Pressable
          onPress={() => setFilterFav((v) => !v)}
          style={({ pressed }) => [
            {
              backgroundColor: filterFav ? theme.primary : theme.chip,
              borderRadius: 8,
              padding: 8,
              marginLeft: 10,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Feather name="heart" size={18} color={filterFav ? '#fff' : theme.text} />
        </Pressable>
      </View>
      {/* Grid/kart görünümü */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={{ padding: 12 }}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        renderItem={({ item }) => (
          <CollectionCard
            title={item.title}
            imageUrl={item.imageUrl}
            category={item.category || t('common.general')}
            price={item.price}
            isFavorite={item.isFavorite}
            theme={theme}
            onPress={() => onSelect?.(item)}
          />
        )}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 60, opacity: 0.7 }}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>📦</Text>
            <Text style={{ color: theme.sub, fontSize: 16 }}>{t('empty.collection.title')}</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  searchWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 8,
  },
});
