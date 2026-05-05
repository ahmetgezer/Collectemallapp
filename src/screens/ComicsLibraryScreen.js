import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import {
  FlatList,
  Image,
  ImageBackground,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import AnimatedPressable from '../components/AnimatedPressable';
import Chip from '../components/AppChip';
import Cover from '../components/AppCover';
import ComicNews from '../components/ComicNews';
import MiniViewToggle from '../components/MiniViewToggle';
import PortfolioBanner from '../components/PortfolioBanner';
import CardItem from '../components/LibraryCardItem';
import Select, { SelectInput } from '../components/SelectModal';
import { Badge } from '../components/UIComponents';
import { FilterSection } from '../features/shared/components';
import { FORMATS } from '../constants/collection';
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
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  listCoverWrap: {
    width: 80,
    borderRadius: 12,
    padding: 2,
    borderWidth: 1,
  },
  listMeta: {
    flex: 1,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  listSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  listDescription: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 6,
  },
  listChips: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    gap: 6,
    marginTop: 8,
  },
  listFavButton: {
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  listCardImage: {
    borderRadius: 16,
  },
  listCardOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  pillActive: {
    backgroundColor: '#2563eb',
  },
};

const TURKISH_LETTERS = /[a-zçğıöşü]/i;
const ACRONYMS = ['DC', 'TPB', 'ISBN', 'CGC', 'USA', 'UK', 'EU'];

function toTitleCase(value, locale) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const lower = raw.toLocaleLowerCase(locale);
  let result = '';
  let shouldCapitalize = true;

  for (let i = 0; i < lower.length; i += 1) {
    const ch = lower[i];
    if (shouldCapitalize && TURKISH_LETTERS.test(ch)) {
      result += ch.toLocaleUpperCase(locale);
      shouldCapitalize = false;
    } else {
      result += ch;
    }

    if (/[\\s\\-–—\\/|:;,.!?()\\[\\]{}'"…]/.test(ch)) {
      shouldCapitalize = true;
    }
  }

  ACRONYMS.forEach((acronym) => {
    const re = new RegExp(`\\b${acronym.toLowerCase()}\\b`, 'g');
    result = result.replace(re, acronym);
  });

  return result;
}

function toSentenceCase(value, locale) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const lower = raw.toLocaleLowerCase(locale);
  let result = '';
  let shouldCapitalize = true;

  for (let i = 0; i < lower.length; i += 1) {
    const ch = lower[i];
    if (shouldCapitalize && TURKISH_LETTERS.test(ch)) {
      result += ch.toLocaleUpperCase(locale);
      shouldCapitalize = false;
    } else {
      result += ch;
    }

    if (ch === '.' || ch === '!' || ch === '?' || ch === '…' || ch === '\n') {
      shouldCapitalize = true;
    }
  }

  result = result.replace(/\(\s*([a-zçğıöşü])/g, (_, c) => `(${c.toLocaleUpperCase(locale)}`);

  ACRONYMS.forEach((acronym) => {
    const re = new RegExp(`\\b${acronym.toLowerCase()}\\b`, 'g');
    result = result.replace(re, acronym);
  });

  return result;
}

export default function ComicsLibraryScreen(props) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const modalBottomPadding = 16 + Math.max(insets.bottom, 60);
  const {
    theme,
    viewModeComics,
    setViewModeComics,
    comicsListData,
    comicsFinal,
    listPerfProps,
    newsEnabled,
    searchOpen,
    showSummary,
    collection,
    displayCcy,
    fx,
    favorites,
    toggleFav,
    filtersOpen,
    setFiltersOpen,
    favOnly,
    setFavOnly,
    publisherFilter,
    setPublisherFilter,
    authorFilter,
    setAuthorFilter,
    artistFilter,
    setArtistFilter,
    categoryFilter,
    setCategoryFilter,
    categoryOptions,
    formatFilter,
    setFormatFilter,
    readFilter,
    setReadFilter,
    conditionFilter,
    setConditionFilter,
    conditionOptions,
    comicShelfFilter,
    setComicShelfFilter,
    comicBoxFilter,
    setComicBoxFilter,
    comicFolderFilter,
    setComicFolderFilter,
    yearMin,
    setYearMin,
    yearMax,
    setYearMax,
    sortKey,
    setSortKey,
    clearAllFilters,
    setSelected,
    setView,
    openWriteView,
    showComicsSkeleton,
    renderGridSkeleton,
  } = props;

  if (!theme) return <View />;

  const isComics = true;
  const backgroundSource = theme?.comicsLibraryBackground;

  const content = (
    <View style={{ flex: 1, position: 'relative' }}>
      <FlatList
        data={viewModeComics === 'list' ? comicsListData : comicsFinal}
        key={viewModeComics === 'list' ? 'list1' : viewModeComics === 'grid' ? 'grid2' : 'covers3'}
        numColumns={viewModeComics === 'grid' ? 2 : viewModeComics === 'covers' ? 3 : 1}
        columnWrapperStyle={viewModeComics === 'list' ? undefined : { gap: 12, paddingVertical: 6 }}
        keyExtractor={(it, idx) =>
          it.__type === 'libraryAd'
            ? `library-ad-${it.id || 'default'}`
            : String(it.id ?? it.isbn ?? `comic-${idx}`)
        }
        contentContainerStyle={{ paddingBottom: 90, paddingHorizontal: 16 }}
        {...listPerfProps}
        ListHeaderComponent={() => (
          <View>
            {/* Haber şeridi artık header’da */}
            {newsEnabled && !searchOpen && <ComicNews theme={theme} />}
            {!newsEnabled || searchOpen ? <View style={{ height: 10 }} /> : null}
            <View style={{ height: 10 }} />

            {/* Toplam değer kartı - Koleksiyon boş olsa bile göster */}
            {showSummary && (
              <PortfolioBanner list={collection} displayCcy={displayCcy} theme={theme} fx={fx} />
            )}

            {/* Üst araç çubuğu: Filtreler butonu + sağda görünüm */}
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
              {/* Sol: tek bir Filtreler çipi */}
              <Chip
                theme={theme}
                active={filtersOpen}
                onPress={() => {
                  __DEV__ && console.log('?? Filters toggled:', !filtersOpen);
                  setFiltersOpen(!filtersOpen);
                }}
              >
                {filtersOpen ? `${t('filters.title')} ^` : `${t('filters.title')} v`}
              </Chip>

              {/* Sağ: küçük görünüm anahtarı (list / grid / covers) */}
              <MiniViewToggle mode={viewModeComics} onChange={setViewModeComics} theme={theme} />
            </View>

            {/* Aşağı doğru açılan panel */}
            {filtersOpen && (
              <Modal
                visible={filtersOpen}
                animationType="slide"
                onRequestClose={() => setFiltersOpen(false)}
              >
                <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
                  {/* Header */}
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      borderBottomWidth: 1,
                      borderBottomColor: theme.line,
                    }}
                  >
                    <Text style={{ color: theme.text, fontWeight: '800', fontSize: 18 }}>
                      {t('filters.title')}
                    </Text>
                    <Pressable onPress={() => setFiltersOpen(false)}>
                      <Text style={{ color: theme.primary, fontWeight: '700' }}>
                        {t('common.close')}
                      </Text>
                    </Pressable>
                  </View>

                  {/* Scrollable Content */}
                  <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                  >
                    {/* 1) Genel */}
                    <FilterSection title={t('filters.sections.general')} theme={theme}>
                      <Chip theme={theme} active={favOnly} onPress={() => setFavOnly((v) => !v)}>
                        {t('bottomBar.favorites')}
                      </Chip>
                    </FilterSection>

                    {/* 2) Yayıncı */}
                    <FilterSection title={t('comicForm.fields.publisher')} theme={theme}>
                      <Select
                        value={publisherFilter}
                        onChange={setPublisherFilter}
                        options={[...new Set(collection.map((it) => it.publisher).filter(Boolean))]}
                        placeholder={t('filters.publisher.all')}
                        theme={theme}
                        allowCustom={true}
                      />
                    </FilterSection>

                    {/* 3) Yazar */}
                    <FilterSection title={t('details.comics.fields.author')} theme={theme}>
                      <Select
                        value={authorFilter}
                        onChange={setAuthorFilter}
                        options={[...new Set(collection.map((it) => it.author).filter(Boolean))]}
                        placeholder={t('filters.author.all')}
                        theme={theme}
                        allowCustom={true}
                      />
                    </FilterSection>

                    {/* 4) Çizer */}
                    <FilterSection title={t('details.comics.fields.artist')} theme={theme}>
                      <Select
                        value={artistFilter}
                        onChange={setArtistFilter}
                        options={[...new Set(collection.map((it) => it.artist).filter(Boolean))]}
                        placeholder={t('filters.artist.all')}
                        theme={theme}
                        allowCustom={true}
                      />
                    </FilterSection>

                    {/* 5) Kategori */}
                    <FilterSection title={t('comicForm.fields.category')} theme={theme}>
                      <SelectInput
                        value={categoryFilter}
                        onChange={setCategoryFilter}
                        options={categoryOptions}
                        placeholder={t('filters.category.all')}
                        theme={theme}
                      />
                    </FilterSection>

                    {/* 6) Format */}
                    <FilterSection title={t('comicForm.fields.format')} theme={theme}>
                      <SelectInput
                        value={formatFilter}
                        onChange={setFormatFilter}
                        options={FORMATS}
                        placeholder={t('filters.format.all')}
                        theme={theme}
                      />
                    </FilterSection>

                    {/* 7) Okuma Durumu */}
                    <FilterSection title={t('comicForm.fields.readStatus')} theme={theme}>
                      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                        <Chip
                          theme={theme}
                          active={readFilter === null}
                          onPress={() => setReadFilter(null)}
                        >
                          {t('filters.read.all')}
                        </Chip>
                        <Chip
                          theme={theme}
                          active={readFilter === 'Okundu'}
                          onPress={() => setReadFilter('Okundu')}
                        >
                          {t('filters.read.read')}
                        </Chip>
                        <Chip
                          theme={theme}
                          active={readFilter === 'Okunacak'}
                          onPress={() => setReadFilter('Okunacak')}
                        >
                          {t('filters.read.toRead')}
                        </Chip>
                        <Chip
                          theme={theme}
                          active={readFilter === 'Okunuyor'}
                          onPress={() => setReadFilter('Okunuyor')}
                        >
                          {t('filters.read.reading')}
                        </Chip>
                      </View>
                    </FilterSection>

                    {/* 8) Durum */}
                    <FilterSection title={t('comicForm.fields.condition')} theme={theme}>
                      <SelectInput
                        value={conditionFilter}
                        onChange={setConditionFilter}
                        options={conditionOptions}
                        placeholder={t('filters.condition.all')}
                        theme={theme}
                      />
                    </FilterSection>

                    {/* 9) Konum (Raf/Kutu/Klasör) */}
                    <FilterSection title={t('details.sections.location')} theme={theme}>
                      <View style={{ gap: 10 }}>
                        <SelectInput
                          value={comicShelfFilter}
                          onChange={setComicShelfFilter}
                          options={[
                            ...new Set(
                              ensureArray(collection)
                                .map((it) => it.locationShelf)
                                .filter(Boolean)
                            ),
                          ]}
                          placeholder={t('filters.location.shelf.all')}
                          theme={theme}
                          allowCustom={true}
                        />
                        <SelectInput
                          value={comicBoxFilter}
                          onChange={setComicBoxFilter}
                          options={[
                            ...new Set(
                              ensureArray(collection)
                                .map((it) => it.locationBox)
                                .filter(Boolean)
                            ),
                          ]}
                          placeholder={t('filters.location.box.all')}
                          theme={theme}
                          allowCustom={true}
                        />
                        <SelectInput
                          value={comicFolderFilter}
                          onChange={setComicFolderFilter}
                          options={[
                            ...new Set(
                              ensureArray(collection)
                                .map((it) => it.locationFolder)
                                .filter(Boolean)
                            ),
                          ]}
                          placeholder={t('filters.location.folder.all')}
                          theme={theme}
                          allowCustom={true}
                        />
                      </View>
                    </FilterSection>

                    {/* 10) Yıl Aralığı */}
                    <FilterSection title={t('filters.yearRange')} theme={theme}>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TextInput
                          value={yearMin}
                          onChangeText={setYearMin}
                          keyboardType="numeric"
                          placeholder={t('filters.year.min')}
                          placeholderTextColor={theme.sub}
                          style={[
                            styles.input,
                            {
                              flex: 1,
                              color: theme.text,
                              backgroundColor: theme.card,
                              borderColor: theme.line,
                            },
                          ]}
                        />
                        <TextInput
                          value={yearMax}
                          onChangeText={setYearMax}
                          keyboardType="numeric"
                          placeholder={t('filters.year.max')}
                          placeholderTextColor={theme.sub}
                          style={[
                            styles.input,
                            {
                              flex: 1,
                              color: theme.text,
                              backgroundColor: theme.card,
                              borderColor: theme.line,
                            },
                          ]}
                        />
                      </View>
                    </FilterSection>

                    {/* 10) Sıralama */}
                    <FilterSection title={t('filters.sort')} theme={theme}>
                      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                        {[
                          ['date_desc', t('sort.date_desc')],
                          ['title_asc', t('sort.title_asc')],
                          ['year_desc', t('sort.year_desc')],
                          ['value_desc', t('sort.value_desc')],
                        ].map(([k, label]) => (
                          <Chip
                            key={k}
                            theme={theme}
                            active={sortKey === k}
                            onPress={() => setSortKey(k)}
                          >
                            {label}
                          </Chip>
                        ))}
                      </View>
                    </FilterSection>
                  </ScrollView>

                  {/* Bottom Buttons */}
                  <View
                    style={{
                      paddingHorizontal: 16,
                      paddingTop: 16,
                      paddingBottom: modalBottomPadding,
                      borderTopWidth: 1,
                      borderTopColor: theme.line,
                      backgroundColor: theme.card,
                    }}
                  >
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <AnimatedPressable
                        onPress={() => {
                          clearAllFilters();
                        }}
                        haptic={true}
                        style={[
                          ss.btn,
                          {
                            flex: 1,
                            minHeight: 44,
                            backgroundColor: theme.text,
                            borderWidth: 1,
                            borderColor: theme.line,
                            borderRadius: 22,
                          },
                        ]}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Feather name="trash-2" size={16} color={theme.bg} />
                          <Text style={[ss.btnText, { color: theme.bg, letterSpacing: 0.2 }]}>
                            {t('common.clear')}
                          </Text>
                        </View>
                      </AnimatedPressable>
                      <AnimatedPressable
                        onPress={() => setFiltersOpen(false)}
                        haptic={true}
                        style={[
                          ss.btn,
                          {
                            flex: 1,
                            minHeight: 44,
                            backgroundColor: theme.primary,
                            borderRadius: 22,
                          },
                        ]}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Feather name="check" size={16} color={theme.primaryText} />
                          <Text
                            style={[ss.btnText, { color: theme.primaryText, letterSpacing: 0.2 }]}
                          >
                            {t('common.apply')}
                          </Text>
                        </View>
                      </AnimatedPressable>
                    </View>
                  </View>
                </SafeAreaView>
              </Modal>
            )}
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

          const key = item.id || item.isbn;
          const isFav = favorites.includes(key);

          if (viewModeComics === 'list') {
            const caseLocale = i18n?.language?.startsWith('tr') ? 'tr-TR' : 'en-US';
            const listCardBackgroundImage = theme?.comicsCardListBackgroundImage;
            const listCardOverlayColor = theme?.comicsCardListOverlay ?? 'rgba(9, 12, 30, 0.55)';
            const listCardBaseColor = theme?.comicsCardListBaseColor ?? theme.card;
            const listCardBorderColor = theme?.comicsCardListBorderColor ?? theme.line;
            const listCardBorderWidth =
              theme?.comicsCardListBorderWidth ?? styles.rowCard.borderWidth;
            const typeLabel = item?.format;
            const subtitle = item?.seriesName;
            const title = item?.title || t('common.noTitle');
            const description = String(item?.info || item?.description || item?.notes || '').trim();
            const formatLabel = (() => {
              if (!typeLabel) return '';
              const raw = String(typeLabel).trim();
              const normalized = raw.toLowerCase();
              if (
                normalized === 'trade paperback (softcover)' ||
                normalized === 'trade paperback (soft cover)'
              ) {
                return 'TPB (Softcover)';
              }
              if (normalized === 'trade paperback' || normalized === 'tpb') return 'TPB';
              return raw;
            })();
            const titleText = toTitleCase(title, caseLocale);
            const subtitleText = subtitle ? toSentenceCase(subtitle, caseLocale) : '';
            const descriptionText = description ? toSentenceCase(description, caseLocale) : '';
            const publisherText = item?.publisher ? toSentenceCase(item.publisher, caseLocale) : '';
            const readStatusText = item?.readStatus
              ? toSentenceCase(item.readStatus, caseLocale)
              : '';
            const formatText = formatLabel ? toSentenceCase(formatLabel, caseLocale) : '';

            const listCardStyle = [
              styles.rowCard,
              {
                backgroundColor: listCardBackgroundImage ? 'transparent' : listCardBaseColor,
                borderColor: listCardBorderColor,
                borderWidth: listCardBorderWidth,
                borderRadius: 16,
                alignItems: 'flex-start',
                overflow: 'hidden',
              },
            ];

            const listContent = (
              <>
                <View
                  style={[
                    styles.listCoverWrap,
                    {
                      borderColor: listCardBorderColor,
                      backgroundColor: theme.bg,
                    },
                  ]}
                >
                  <Cover uri={item.image} title={title} theme={theme} rounded={10} />
                </View>
                <View style={[styles.listMeta, { marginLeft: 12 }]}>
                  <Text style={[styles.listTitle, { color: theme.text }]} numberOfLines={2}>
                    {titleText}
                  </Text>
                  {!!descriptionText && (
                    <Text style={[styles.listDescription, { color: theme.sub }]} numberOfLines={2}>
                      {descriptionText}
                    </Text>
                  )}
                  <View style={styles.listChips}>
                    {!!readStatusText && (
                      <Badge
                        label={readStatusText}
                        tone={(() => {
                          const s = String(item.readStatus).toLowerCase();
                          if (s.includes('okundu') || s === 'read') return 'success';
                          if (s.includes('okunmad') || s === 'unread') return 'danger';
                          if (s.includes('okunuyor') || s === 'reading') return 'warning';
                          return 'info';
                        })()}
                        theme={theme}
                        style={{
                          flex: 1,
                          minWidth: 0,
                          marginRight: 0,
                          marginBottom: 0,
                          alignSelf: 'stretch',
                          paddingHorizontal: 6,
                        }}
                        textStyle={{ textAlign: 'center' }}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      />
                    )}
                    {!!publisherText && (
                      <Badge
                        label={publisherText}
                        tone="teal"
                        theme={theme}
                        style={{
                          flex: 1,
                          minWidth: 0,
                          marginRight: 0,
                          marginBottom: 0,
                          alignSelf: 'stretch',
                          paddingHorizontal: 6,
                        }}
                        textStyle={{ textAlign: 'center' }}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      />
                    )}
                    {!!formatText && (
                      <Badge
                        label={formatText}
                        tone="purple"
                        theme={theme}
                        style={{
                          flex: 1,
                          minWidth: 0,
                          marginRight: 0,
                          marginBottom: 0,
                          alignSelf: 'stretch',
                          paddingHorizontal: 6,
                        }}
                        textStyle={{ textAlign: 'center' }}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      />
                    )}
                  </View>
                </View>
                <Pressable
                  onPress={() => toggleFav(key)}
                  style={[
                    styles.listFavButton,
                    {
                      borderColor: listCardBorderColor,
                      backgroundColor: theme.bg,
                      marginTop: 2,
                    },
                  ]}
                >
                  <Feather name="heart" size={18} color={isFav ? theme.danger : theme.sub} />
                </Pressable>
              </>
            );

            return (
              <View style={{ width: '100%' }}>
                <Pressable
                  onPress={() => {
                    setSelected(key);
                    setView('detail');
                  }}
                >
                  {listCardBackgroundImage ? (
                    <ImageBackground
                      source={listCardBackgroundImage}
                      style={listCardStyle}
                      imageStyle={styles.listCardImage}
                      resizeMode="cover"
                    >
                      <View
                        pointerEvents="none"
                        style={[styles.listCardOverlay, { backgroundColor: listCardOverlayColor }]}
                      />
                      {listContent}
                    </ImageBackground>
                  ) : (
                    <View style={listCardStyle}>{listContent}</View>
                  )}
                </Pressable>
              </View>
            );
          }

          // GRID ve COVERS görünümleri
          if (viewModeComics === 'grid') {
            const title = item.title || `(${t('common.noTitle')})`;
            return (
              <View style={{ flex: 1 }}>
                <Pressable
                  onPress={() => {
                    setSelected(key);
                    setView('detail');
                  }}
                >
                  <View
                    style={{
                      borderWidth: 1,
                      borderRadius: 12,
                      padding: 8,
                      borderColor: theme.line,
                      backgroundColor: theme.card,
                    }}
                  >
                    <View style={{ position: 'relative' }}>
                      <Cover uri={item.image} title={item.title} theme={theme} />
                      <Pressable
                        onPress={() => toggleFav(key)}
                        style={{
                          position: 'absolute',
                          top: 6,
                          right: 6,
                          paddingHorizontal: 6,
                          paddingVertical: 4,
                          transform: [{ scale: 1.25 }],
                          borderRadius: 999,
                          backgroundColor: theme.card,
                          borderWidth: 1,
                          borderColor: theme.line,
                        }}
                      >
                        <Feather name="heart" size={14} color={isFav ? theme.danger : theme.sub} />
                      </Pressable>
                    </View>
                    <Text
                      style={{
                        color: theme.text,
                        fontWeight: '700',
                        marginTop: 6,
                      }}
                      numberOfLines={2}
                    >
                      {title}
                    </Text>
                    {!isComics && (item.brand || item.scale) ? (
                      <View style={{ flexDirection: 'row', marginTop: 6 }}>
                        {item.brand ? <Chip theme={theme}>{String(item.brand)}</Chip> : null}
                        {item.scale ? <Chip theme={theme}>{String(item.scale)}</Chip> : null}
                      </View>
                    ) : null}
                  </View>
                </Pressable>
              </View>
            );
          }

          // COVERS
          return (
            <View style={{ flex: 1 }}>
              <Pressable
                onPress={() => {
                  setSelected(key);
                  setView('detail');
                }}
              >
                <View style={{ position: 'relative' }}>
                  <Cover uri={item.image} title={item.title} theme={theme} />
                  <Pressable
                    onPress={() => toggleFav(key)}
                    style={{
                      position: 'absolute',
                      top: 6,
                      right: 6,
                      paddingHorizontal: 6,
                      paddingVertical: 3,
                      transform: [{ scale: 1.25 }],
                      borderRadius: 999,
                      backgroundColor: theme.card,
                      borderWidth: 1,
                      borderColor: theme.line,
                    }}
                  >
                    <Feather name="heart" size={14} color={isFav ? theme.danger : theme.sub} />
                  </Pressable>
                  {!isComics && (item.brand || item.scale) ? (
                    <View
                      style={{
                        position: 'absolute',
                        bottom: 6,
                        left: 6,
                        right: 6,
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                      }}
                    >
                      {item.brand ? <Chip theme={theme}>{String(item.brand)}</Chip> : null}
                      {item.scale ? <Chip theme={theme}>{String(item.scale)}</Chip> : null}
                    </View>
                  ) : null}
                </View>
              </Pressable>
            </View>
          );
        }}
        ItemSeparatorComponent={
          viewModeComics === 'list' ? () => <View style={{ height: 12 }} /> : undefined
        }
        ListEmptyComponent={() => (
          <View style={{ alignItems: 'center', marginTop: 20, paddingHorizontal: 24 }}>
            {Array.isArray(collection) && collection.length > 0 ? (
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
                    onPress={() => clearAllFilters?.()}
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
                <Feather
                  name="book-open"
                  size={42}
                  color={theme.sub}
                  style={{ marginBottom: 12 }}
                />
                <Text
                  style={{
                    color: theme.sub,
                    fontSize: 18,
                    fontWeight: '700',
                    textAlign: 'center',
                    marginBottom: 8,
                  }}
                >
                  {t('empty.comics.title')}
                </Text>
                <Text
                  style={{ color: theme.sub, fontSize: 15, textAlign: 'center', marginBottom: 16 }}
                >
                  {t('empty.comics.body')}
                </Text>
                <View style={{ width: '100%', maxWidth: 260 }}>
                  <AnimatedPressable
                    onPress={() => openWriteView('addItem')}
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
                        {t('actions.addComic')}
                      </Text>
                    </View>
                  </AnimatedPressable>
                </View>
              </>
            )}
          </View>
        )}
      />
      {showComicsSkeleton && (viewModeComics === 'grid' || viewModeComics === 'covers') && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: theme.bg,
            paddingHorizontal: 16,
            paddingTop: 12,
          }}
        >
          {renderGridSkeleton(viewModeComics)}
        </View>
      )}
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
