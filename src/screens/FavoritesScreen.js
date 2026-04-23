import React from 'react';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import { FlatList, Image, Pressable, Text, View } from 'react-native';
import { ensureArray } from '../utils/collectionHelpers';

export default function FavoritesScreen({
  theme,
  collectionType,
  collection,
  cards,
  manga,
  figures,
  modelCars,
  favorites,
  cardFavorites,
  figureFavorites,
  modelCarFavorites,
  favoritesListPerfProps,
  setSelected,
  setView,
  toggleFav,
  toggleModelCarFav,
}) {
  const { t } = useTranslation();

  return (
    <FlatList
      data={(() => {
        let items = [];
        let favList = [];

        if (collectionType === 'comics') {
          items = ensureArray(collection);
          favList = ensureArray(favorites);
        } else if (collectionType === 'cards') {
          items = ensureArray(cards);
          favList = ensureArray(cardFavorites);
        } else if (collectionType === 'manga') {
          items = ensureArray(manga);
          favList = ensureArray(favorites);
        } else if (collectionType === 'figures') {
          items = ensureArray(figures);
          favList = ensureArray(figureFavorites);
        } else if (collectionType === 'modelcars') {
          items = ensureArray(modelCars);
          favList = ensureArray(modelCarFavorites);
        }

        return items.filter((it) => favList.includes(it.id || it.isbn));
      })()}
      key={'covers3'}
      numColumns={3}
      columnWrapperStyle={{ gap: 8, paddingVertical: 4 }}
      keyExtractor={(it, idx) => String(it.id ?? it.isbn ?? `fav-${idx}`)}
      contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 100 }}
      {...favoritesListPerfProps}
      ListHeaderComponent={() => (
        <Text
          style={[
            { fontSize: 18, fontWeight: '800', marginTop: 16, marginBottom: 8 },
            { color: theme.text },
          ]}
        >
          {t('bottomBar.favorites')}
        </Text>
      )}
      renderItem={({ item: it }) => {
        const key = it.id || it.isbn;
        const title =
          collectionType === 'comics' || collectionType === 'manga'
            ? it.title || `(${t('common.noTitle')})`
            : collectionType === 'cards'
              ? it.cardName || it.name || `(${t('common.unnamed')})`
            : it.name || `(${t('common.unnamed')})`;

        const detailView =
          collectionType === 'comics'
            ? 'detail'
            : collectionType === 'cards'
              ? 'cardDetail'
            : collectionType === 'manga'
              ? 'mangaDetail'
              : collectionType === 'figures'
                ? 'figureDetail'
                : 'modelcarDetail';

        const toggleFavFunc =
          collectionType === 'modelcars' ? (id) => toggleModelCarFav(id) : (id) => toggleFav(id);

        const favList =
          collectionType === 'comics' || collectionType === 'manga'
            ? ensureArray(favorites)
            : collectionType === 'cards'
              ? ensureArray(cardFavorites)
            : collectionType === 'figures'
              ? ensureArray(figureFavorites)
              : ensureArray(modelCarFavorites);

        return (
          <Pressable
            key={key}
            onPress={() => {
              setSelected(key);
              setView(detailView);
            }}
            style={{ flex: 1 }}
          >
            <View
              style={{
                flex: 1,
                backgroundColor: theme.card,
                borderColor: theme.line,
                borderWidth: 1,
                borderRadius: 12,
                overflow: 'hidden',
                justifyContent: 'space-between',
              }}
            >
              <View style={{ position: 'relative' }}>
                <Image
                  source={{
                    uri:
                      it.coverUrl || it.imageUrl || it.image || 'https://via.placeholder.com/150',
                  }}
                  style={{
                    width: '100%',
                    height: 160,
                    backgroundColor: theme.line,
                  }}
                  resizeMode="cover"
                />

                <Pressable
                  onPress={() => toggleFavFunc(key)}
                  style={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    borderRadius: 20,
                    width: 32,
                    height: 32,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Feather
                    name="heart"
                    size={18}
                    color={favList.includes(key) ? theme.danger : '#fff'}
                  />
                </Pressable>
              </View>

              <View style={{ padding: 6, flex: 1, justifyContent: 'space-between' }}>
                <Text
                  style={[{ fontWeight: '700', color: theme.text, fontSize: 12 }]}
                  numberOfLines={2}
                >
                  {title}
                </Text>
                {/* Subtitle removed: keep only title */}
              </View>
            </View>
          </Pressable>
        );
      }}
    />
  );
}
