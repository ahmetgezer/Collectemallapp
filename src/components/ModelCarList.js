/* eslint-disable no-unused-vars */
import { Platform } from 'react-native';
console.log('Platform TEST:', Platform?.OS);

// src/components/ModelCarList.js
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, Text, View } from 'react-native';
import useListPerfProps from '../hooks/useListPerfProps';
import SmartImage from './SmartImage';

export default function ModelCarList({
  theme,
  items = [],
  onSelect,
  favorites = [],
  toggleFav,
  newsSlide,
  viewMode = 'grid', // DIŞARIDAN GELEN MODE
  onChangeViewMode, // DIŞARIDAN DEĞİŞTİRİLİYOR
}) {
  const { t } = useTranslation();
  // FAV CHECK (direct favorites.includes kullanılıyor)

  // RENDER — LIST ITEM
  const renderListItem = ({ item }) => (
    <Pressable
      onPress={() => onSelect(item.id)}
      style={{
        flexDirection: 'row',
        backgroundColor: theme.card,
        borderWidth: 1,
        borderColor: theme.line,
        padding: 12,
        borderRadius: 18,
        marginBottom: 12,
        gap: 12,
      }}
    >
      {/* IMAGE */}
      {item.image ? (
        <SmartImage
          uri={item.image}
          recyclingKey={`modelcars-list-${item.id}`}
          cachePolicy="disk"
          style={{ width: 80, height: 110, borderRadius: 12 }}
        />
      ) : (
        <View
          style={{
            width: 80,
            height: 110,
            borderRadius: 12,
            backgroundColor: theme.bg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Feather name="image" size={28} color={theme.sub} />
        </View>
      )}

      {/* CONTENT */}
      <View style={{ flex: 1 }}>
        {/* TITLE */}
        <Text
          numberOfLines={1}
          style={{
            color: theme.text,
            fontWeight: '800',
            fontSize: 16,
            marginBottom: 6,
          }}
        >
          {item.title || t('common.unnamed')}
        </Text>

        {/* CHIP SATIRI 1 */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {/* BRAND */}
          {item.brand && (
            <View
              style={{
                backgroundColor: theme.chip,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 12,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '700' }}>{item.brand}</Text>
            </View>
          )}

          {/* SCALE */}
          {item.scale && (
            <View
              style={{
                backgroundColor: theme.chip,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 12,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '700' }}>{item.scale}</Text>
            </View>
          )}
        </View>

        {/* CHIP SATIRI 2 */}
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 6,
            marginTop: 6,
          }}
        >
          {/* YEAR */}
          {item.year && (
            <View
              style={{
                backgroundColor: theme.chip,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 12,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '700' }}>{item.year}</Text>
            </View>
          )}

          {/* PRICE */}
          {item.price && (
            <View
              style={{
                backgroundColor: theme.chip,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 12,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '700' }}>{item.price} ₺</Text>
            </View>
          )}
        </View>
      </View>

      {/* FAV ICON */}
      <Pressable
        onPress={() => toggleFav(item.id)}
        style={{ padding: 4 }} // tıklama alanı rahat olsun
      >
        <Text
          style={{
            fontSize: 20,
            marginLeft: 6,
          }}
        >
          {favorites.includes(item.id)
            ? Platform.OS === 'web'
              ? '❤️'
              : '❤️'
            : Platform.OS === 'web'
              ? '♡'
              : '🤍'}
        </Text>
      </Pressable>
    </Pressable>
  );

  // RENDER — GRID ITEM
  const renderGridItem = ({ item }) => (
    <Pressable
      onPress={() => onSelect(item.id)}
      style={{
        backgroundColor: theme.card,
        borderWidth: 1,
        borderColor: theme.line,
        padding: 12,
        borderRadius: 18,
        marginBottom: 12,
        flex: 1,
        marginHorizontal: 6,
      }}
    >
      <SmartImage
        uri={item.image}
        recyclingKey={`modelcars-grid-${item.id}`}
        cachePolicy="disk"
        style={{ width: '100%', height: 110, borderRadius: 12, marginBottom: 8 }}
      />

      <Text
        numberOfLines={1}
        style={{
          color: theme.text,
          fontWeight: '800',
          fontSize: 15,
          marginBottom: 6,
        }}
      >
        {item.title}
      </Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {item.brand && (
          <View
            style={{
              backgroundColor: theme.chip,
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 10,
            }}
          >
            <Text style={{ color: theme.text, fontWeight: '700', fontSize: 12 }}>{item.brand}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );

  // RENDER — CARD / IMAGE MODE
  const renderCardItem = ({ item }) => (
    <Pressable
      onPress={() => onSelect(item.id)}
      style={{
        backgroundColor: theme.card,
        borderWidth: 1,
        borderColor: theme.line,
        padding: 12,
        borderRadius: 14,
        marginBottom: 14,
      }}
    >
      {item.image ? (
        <SmartImage
          uri={item.image}
          recyclingKey={`modelcars-card-${item.id}`}
          cachePolicy="disk"
          style={{ width: '100%', height: 180, borderRadius: 12, marginBottom: 12 }}
        />
      ) : (
        <View
          style={{
            width: '100%',
            height: 180,
            backgroundColor: theme.bg,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
          }}
        >
          <Feather name="image" size={26} color={theme.sub} />
        </View>
      )}

      <Text numberOfLines={1} style={{ color: theme.text, fontWeight: '900', fontSize: 16 }}>
        {item.title}
      </Text>
      <Text numberOfLines={1} style={{ color: theme.sub, marginTop: 4 }}>
        {item.brand}
      </Text>
    </Pressable>
  );

  // WHICH MODE?
  const renderItem =
    viewMode === 'list' ? renderListItem : viewMode === 'card' ? renderCardItem : renderGridItem;

  const numColumns = viewMode === 'grid' ? 2 : 1;

  const perfProps = useListPerfProps();
  return (
    <FlatList
      data={items}
      key={viewMode + '_layout'} // layout refresh
      numColumns={numColumns}
      contentContainerStyle={{ padding: 16 }}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      {...perfProps}
    />
  );
}
