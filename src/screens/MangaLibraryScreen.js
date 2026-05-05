import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { FlatList, Image, ImageBackground, Linking, Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import AnimatedPressable from '../components/AnimatedPressable';
import CardItem from '../components/LibraryCardItem';
import MangaNews from '../components/MangaNews';
import MiniViewToggle from '../components/MiniViewToggle';
import PortfolioBanner from '../components/PortfolioBanner';
import { useManga, useMangaFavorites, useMangaUI } from '../shared/hooks';
import { insertLibraryAds } from '../utils/adsPlacement';
import { ensureArray } from '../utils/collectionHelpers';

const ss = {
  btn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  btnText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
};

const styles = {
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
};

export default function MangaLibraryScreen({
  theme,
  query,
  searchOpen,
  mangaNewsEnabled = true,
  showSummary,
  displayCcy,
  fx,
  libraryAd,
  showLibraryAd,
  onClearSearch,
  setSelected,
  setView,
  openWriteView,
}) {
  const { t } = useTranslation();
  const { manga } = useManga();
  const { favorites, toggleFavorite } = useMangaFavorites();
  const { viewMode, setViewMode } = useMangaUI();

  const filtered = React.useMemo(() => {
    const q = String(query || '')
      .trim()
      .toLowerCase();
    if (!q) return ensureArray(manga);
    return ensureArray(manga).filter((it) => {
      const bag = [
        it?.title,
        it?.author,
        it?.publisher,
        it?.seriesName,
        it?.year,
        it?.isbn,
        it?.notes,
      ];
      return bag.some((v) =>
        String(v ?? '')
          .toLowerCase()
          .includes(q)
      );
    });
  }, [manga, query]);

  const data = React.useMemo(() => {
    if (!showLibraryAd) return filtered;
    if (!mangaNewsEnabled) {
      return insertLibraryAds(filtered, libraryAd, { positions: [5, 15] });
    }
    return insertLibraryAds(filtered, libraryAd);
  }, [filtered, showLibraryAd, libraryAd, mangaNewsEnabled]);
  const hasAny = ensureArray(manga).length > 0;

  if (!theme) return <View />;

  const backgroundSource = theme?.comicsLibraryBackground;

  const content = (
    <View style={{ flex: 1, position: 'relative' }}>
      <FlatList
        data={data}
        key={viewMode === 'list' ? 'list1' : viewMode === 'grid' ? 'grid2' : 'covers3'}
        numColumns={viewMode === 'grid' ? 2 : viewMode === 'covers' ? 3 : 1}
        columnWrapperStyle={viewMode === 'list' ? undefined : { gap: 12, paddingVertical: 6 }}
        keyExtractor={(it, idx) => String(it?.id ?? it?.isbn ?? `manga-${idx}`)}
        contentContainerStyle={{ paddingBottom: 90, paddingHorizontal: 16 }}
        ListHeaderComponent={() => (
          <View>
            {mangaNewsEnabled && !searchOpen && <MangaNews theme={theme} />}
            {!mangaNewsEnabled || searchOpen ? <View style={{ height: 10 }} /> : null}
            <View style={{ height: 10 }} />

            {showSummary && (
              <PortfolioBanner list={manga} displayCcy={displayCcy} theme={theme} fx={fx} />
            )}

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 8,
                marginBottom: 8,
                paddingRight: 4,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>
                  {t('menu.type.manga')}
                </Text>
                {searchOpen && String(query || '').trim() ? (
                  <Text style={{ color: theme.sub, fontSize: 12 }}>
                    {String(query || '').trim()}
                  </Text>
                ) : null}
              </View>
              <MiniViewToggle mode={viewMode} onChange={setViewMode} theme={theme} />
            </View>
          </View>
        )}
        renderItem={({ item }) => {
          if (item?.__type === 'libraryAd') {
            const ad = item?.ad || {};
            const adTitle =
              ad?.title ||
              (ad?.titleKey ? t(ad.titleKey) : t('recommendationModal.sponsoredTitle'));
            const adSubtitle =
              ad?.subtitle ||
              (ad?.subtitleKey ? t(ad.subtitleKey) : t('recommendationModal.sponsoredSubtitle'));
            const adLink = ad?.link || (ad?.linkKey ? t(ad.linkKey) : '');
            const adCta =
              ad?.ctaText ||
              (ad?.ctaTextKey ? t(ad.ctaTextKey) : t('recommendationModal.sponsoredCta'));
            const adLabel =
              ad?.label || (ad?.labelKey ? t(ad.labelKey) : t('recommendationModal.sponsoredLabel'));
            const adImage = ad?.image || null;
            const adSource = typeof adImage === 'string' ? { uri: adImage } : adImage;

            return (
              <View style={{ width: '100%' }}>
                <View
                  style={[styles.rowCard, { backgroundColor: theme.card, borderColor: theme.line }]}
                >
                  <View style={{ width: 72 }}>
                    {adSource ? (
                      <Image
                        source={adSource}
                        style={{
                          width: 56,
                          height: 56,
                          borderRadius: 10,
                          backgroundColor: theme.line,
                        }}
                        resizeMode="cover"
                      />
                    ) : null}
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={{ fontSize: 12, fontWeight: '800', color: theme.primary }}>
                      {adLabel}
                    </Text>
                    {!!adTitle && (
                      <Text style={[styles.itemTitle, { color: theme.text }]} numberOfLines={1}>
                        {adTitle}
                      </Text>
                    )}
                    {!!adSubtitle && (
                      <Text
                        style={{ color: theme.sub, marginTop: 4, fontSize: 12 }}
                        numberOfLines={2}
                      >
                        {adSubtitle}
                      </Text>
                    )}
                  </View>
                  {!!adLink && (
                    <Pressable onPress={() => Linking.openURL(adLink)} style={{ padding: 10 }}>
                      <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 12 }}>
                        {adCta}
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>
            );
          }

          const key = item?.id || item?.isbn;
          const isFav = ensureArray(favorites).includes(key);
          return (
            <CardItem
              item={item}
              isComics={true}
              collectionTypeOverride="manga"
              mode={viewMode}
              theme={theme}
              isFav={isFav}
              onPress={() => {
                setSelected(key);
                setView('mangaDetail');
              }}
              onToggleFav={() => toggleFavorite(key)}
            />
          );
        }}
        ItemSeparatorComponent={
          viewMode === 'list' ? () => <View style={{ height: 12 }} /> : undefined
        }
        ListEmptyComponent={() => (
          <View style={{ alignItems: 'center', marginTop: 20, paddingHorizontal: 24 }}>
            {hasAny ? (
              <>
                <Feather name="search" size={42} color={theme.sub} style={{ marginBottom: 12 }} />
                <Text
                  style={{
                    color: theme.sub,
                    fontSize: 18,
                    fontWeight: '700',
                    textAlign: 'center',
                    marginBottom: 8,
                  }}
                >
                  {t('common.noResults')}
                </Text>
                <View style={{ width: 220 }}>
                  <AnimatedPressable
                    onPress={onClearSearch}
                    haptic={true}
                    style={[
                      ss.btn,
                      {
                        backgroundColor: theme.card,
                        borderRadius: 22,
                        minHeight: 44,
                        borderWidth: 1,
                        borderColor: theme.line,
                      },
                    ]}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                      }}
                    >
                      <Feather name="trash-2" size={18} color={theme.text} />
                      <Text
                        style={[ss.btnText, { color: theme.text, fontWeight: '700', fontSize: 16 }]}
                      >
                        {t('common.clear')}
                      </Text>
                    </View>
                  </AnimatedPressable>
                </View>
              </>
            ) : (
              <>
                <Feather name="book" size={42} color={theme.sub} style={{ marginBottom: 12 }} />
                <Text
                  style={{
                    color: theme.sub,
                    fontSize: 18,
                    fontWeight: '700',
                    textAlign: 'center',
                    marginBottom: 8,
                  }}
                >
                  {t('empty.manga.title')}
                </Text>
                <Text
                  style={{ color: theme.sub, fontSize: 15, textAlign: 'center', marginBottom: 16 }}
                >
                  {t('empty.manga.body')}
                </Text>
                <View style={{ width: '100%', maxWidth: 260 }}>
                  <AnimatedPressable
                    onPress={() => openWriteView('addManga')}
                    haptic={true}
                    style={[
                      ss.btn,
                      {
                        backgroundColor: theme.primary,
                        borderRadius: 22,
                        minHeight: 44,
                      },
                    ]}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                      }}
                    >
                      <Feather name="plus-circle" size={20} color={theme.primaryText} />
                      <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={[
                          ss.btnText,
                          {
                            color: theme.primaryText,
                            fontWeight: '700',
                            fontSize: 16,
                            flexShrink: 1,
                          },
                        ]}
                      >
                        {t('actions.addManga')}
                      </Text>
                    </View>
                  </AnimatedPressable>
                </View>
              </>
            )}
          </View>
        )}
      />
    </View>
  );

  if (!backgroundSource) {
    return content;
  }

  return (
    <ImageBackground source={backgroundSource} style={{ flex: 1 }} resizeMode="cover">
      <View style={{ flex: 1, backgroundColor: 'rgba(12, 23, 58, 0.74)' }}>{content}</View>
    </ImageBackground>
  );
}
