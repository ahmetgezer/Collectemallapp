import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import {
  FlatList,
  Image,
  ImageBackground,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import AnimatedPressable from '../components/AnimatedPressable';
import Chip from '../components/AppChip';
import CardNews from '../components/CardNews';
import CardItem from '../components/LibraryCardItem';
import MiniViewToggle from '../components/MiniViewToggle';
import PortfolioBanner from '../components/PortfolioBanner';
import Select from '../components/SelectModal';
import { FilterSection } from '../features/shared/components';
import { insertLibraryAds } from '../utils/adsPlacement';
import { ensureArray, norm } from '../utils/collectionHelpers';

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

const isSoftDeleted = (item) => {
  const deletedAt = Number(item?.deletedAt || 0);
  return Number.isFinite(deletedAt) && deletedAt > 0;
};

const toNumber = (value) => {
  const n = Number(String(value ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

export default function CardsLibraryScreen({
  theme,
  cards,
  query,
  searchOpen,
  showSummary,
  displayCcy,
  fx,
  favorites,
  listPerfProps,
  viewMode,
  setViewMode,
  onToggleFav,
  onClearSearch,
  setSelected,
  setView,
  openWriteView,
  filtersOpen = false,
  setFiltersOpen,
  favOnly = false,
  setFavOnly,
  gameFilter = '',
  setGameFilter,
  setFilter = '',
  setSetFilter,
  rarityFilter = '',
  setRarityFilter,
  conditionFilter = '',
  setConditionFilter,
  gradedFilter = '',
  setGradedFilter,
  sortKey = 'date_desc',
  setSortKey,
  clearAllFilters,
  cardsNewsEnabled = true,
  libraryAd,
  showLibraryAd = false,
}) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const modalBottomPadding = 16 + Math.max(insets.bottom, 60);

  const favSet = React.useMemo(() => new Set(ensureArray(favorites)), [favorites]);
  const gameOptions = React.useMemo(
    () => [...new Set(ensureArray(cards).map((it) => String(it?.game || '').trim()).filter(Boolean))],
    [cards]
  );
  const setOptions = React.useMemo(
    () =>
      [
        ...new Set(
          ensureArray(cards)
            .flatMap((it) => [String(it?.setCode || '').trim(), String(it?.setName || '').trim()])
            .filter(Boolean)
        ),
      ],
    [cards]
  );
  const rarityOptions = React.useMemo(
    () => [...new Set(ensureArray(cards).map((it) => String(it?.rarity || '').trim()).filter(Boolean))],
    [cards]
  );
  const conditionOptions = React.useMemo(
    () => [...new Set(ensureArray(cards).map((it) => String(it?.condition || '').trim()).filter(Boolean))],
    [cards]
  );
  const gradedOptions = React.useMemo(
    () => [...new Set(ensureArray(cards).map((it) => String(it?.graded || '').trim()).filter(Boolean))],
    [cards]
  );
  const sortOptions = React.useMemo(
    () => [
      { label: t('sort.date_desc'), value: 'date_desc' },
      { label: t('sort.title_asc'), value: 'title_asc' },
      { label: t('sort.value_desc'), value: 'value_desc' },
    ],
    [t]
  );
  const hasActiveFilters = Boolean(
    favOnly || gameFilter || setFilter || rarityFilter || conditionFilter || gradedFilter
  );

  const filteredCards = React.useMemo(() => {
    const all = ensureArray(cards).filter((item) => !isSoftDeleted(item));
    const q = norm(query);
    const gf = norm(gameFilter);
    const sf = norm(setFilter);
    const rf = norm(rarityFilter);
    const cf = norm(conditionFilter);
    const grf = norm(gradedFilter);

    const hit = all.filter((it) => {
      const textOk =
        !q ||
        [
          it?.cardName,
          it?.name,
          it?.game,
          it?.setCode,
          it?.setName,
          it?.cardNumber,
          it?.barcode,
          it?.rarity,
          it?.condition,
          it?.graded,
          it?.grade,
          it?.notes,
        ]
          .map((v) => norm(v))
          .some((v) => v.includes(q));

      const favOk = !favOnly || favSet.has(it?.id);
      const gameOk = !gf || norm(it?.game) === gf;
      const setOk =
        !sf ||
        norm(it?.setCode) === sf ||
        norm(it?.setName) === sf ||
        `${norm(it?.setCode)} ${norm(it?.setName)}`.includes(sf);
      const rarityOk = !rf || norm(it?.rarity) === rf;
      const conditionOk = !cf || norm(it?.condition) === cf;
      const gradedOk = !grf || norm(it?.graded) === grf;

      return textOk && favOk && gameOk && setOk && rarityOk && conditionOk && gradedOk;
    });

    const sorters = {
      date_desc: (a, b) => Number(b?.updatedAt || b?.createdAt || 0) - Number(a?.updatedAt || a?.createdAt || 0),
      title_asc: (a, b) => String(a?.cardName || a?.name || '').localeCompare(String(b?.cardName || b?.name || '')),
      value_desc: (a, b) => {
        const av = toNumber(a?.valueTRY || a?.price || 0);
        const bv = toNumber(b?.valueTRY || b?.price || 0);
        return bv - av;
      },
    };

    return hit.sort(sorters[sortKey] || sorters.date_desc);
  }, [
    cards,
    query,
    favOnly,
    gameFilter,
    setFilter,
    rarityFilter,
    conditionFilter,
    gradedFilter,
    sortKey,
    favSet,
  ]);

  const hasAny = ensureArray(cards).filter((item) => !isSoftDeleted(item)).length > 0;
  const data = React.useMemo(() => {
    if (!showLibraryAd) return filteredCards;
    if (!cardsNewsEnabled) {
      return insertLibraryAds(filteredCards, libraryAd, { positions: [5, 15] });
    }
    return insertLibraryAds(filteredCards, libraryAd);
  }, [filteredCards, showLibraryAd, libraryAd, cardsNewsEnabled]);

  if (!theme) return <View />;

  const backgroundSource = theme?.comicsLibraryBackground;

  const content = (
    <View style={{ flex: 1, position: 'relative' }}>
      <FlatList
        data={data}
        key={viewMode === 'list' ? 'list1' : viewMode === 'grid' ? 'grid2' : 'covers3'}
        numColumns={viewMode === 'grid' ? 2 : viewMode === 'covers' ? 3 : 1}
        columnWrapperStyle={viewMode === 'list' ? undefined : { gap: 12, paddingVertical: 6 }}
        keyExtractor={(it, idx) =>
          it?.__type === 'libraryAd'
            ? `library-ad-${it.id || 'default'}`
            : String(it?.id || `card-${idx}`)
        }
        contentContainerStyle={{ paddingBottom: 90, paddingHorizontal: 16 }}
        {...listPerfProps}
        ListHeaderComponent={() => (
          <View>
            {cardsNewsEnabled && !searchOpen && <CardNews theme={theme} />}
            {!cardsNewsEnabled || searchOpen ? <View style={{ height: 10 }} /> : null}
            <View style={{ height: 20 }} />

            {showSummary && (
              <PortfolioBanner list={cards} displayCcy={displayCcy} theme={theme} fx={fx} />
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
              <Chip
                theme={theme}
                active={filtersOpen}
                onPress={() => setFiltersOpen?.(!filtersOpen)}
              >
                {filtersOpen ? `${t('filters.title')} ^` : `${t('filters.title')} v`}
              </Chip>
              <MiniViewToggle mode={viewMode} onChange={setViewMode} theme={theme} />
            </View>

            {searchOpen && String(query || '').trim() ? (
              <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 8 }}>
                {String(query || '').trim()}
              </Text>
            ) : null}

            {filtersOpen && (
              <Modal
                visible={filtersOpen}
                animationType="slide"
                onRequestClose={() => setFiltersOpen?.(false)}
              >
                <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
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
                    <Pressable onPress={() => setFiltersOpen?.(false)}>
                      <Text style={{ color: theme.primary, fontWeight: '700' }}>
                        {t('common.close')}
                      </Text>
                    </Pressable>
                  </View>

                  <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                  >
                    <FilterSection title={t('filters.sections.general')} theme={theme}>
                      <Chip theme={theme} active={favOnly} onPress={() => setFavOnly?.(!favOnly)}>
                        {t('bottomBar.favorites')}
                      </Chip>
                    </FilterSection>

                    <FilterSection title={t('search.fields.cards.game')} theme={theme}>
                      <Select
                        value={gameFilter}
                        onChange={setGameFilter}
                        options={gameOptions}
                        placeholder={t('common.select')}
                        theme={theme}
                        allowCustom={true}
                      />
                    </FilterSection>

                    <FilterSection title={t('search.fields.cards.setName')} theme={theme}>
                      <Select
                        value={setFilter}
                        onChange={setSetFilter}
                        options={setOptions}
                        placeholder={t('common.select')}
                        theme={theme}
                        allowCustom={true}
                      />
                    </FilterSection>

                    <FilterSection title={t('search.fields.cards.rarity')} theme={theme}>
                      <Select
                        value={rarityFilter}
                        onChange={setRarityFilter}
                        options={rarityOptions}
                        placeholder={t('common.select')}
                        theme={theme}
                        allowCustom={true}
                      />
                    </FilterSection>

                    <FilterSection title={t('search.fields.cards.condition')} theme={theme}>
                      <Select
                        value={conditionFilter}
                        onChange={setConditionFilter}
                        options={conditionOptions}
                        placeholder={t('common.select')}
                        theme={theme}
                        allowCustom={true}
                      />
                    </FilterSection>

                    <FilterSection title={t('search.fields.cards.graded')} theme={theme}>
                      <Select
                        value={gradedFilter}
                        onChange={setGradedFilter}
                        options={gradedOptions}
                        placeholder={t('common.select')}
                        theme={theme}
                        allowCustom={true}
                      />
                    </FilterSection>

                    <FilterSection title={t('filters.sort')} theme={theme}>
                      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                        {sortOptions.map(({ label, value }) => (
                          <Chip
                            key={value}
                            theme={theme}
                            active={sortKey === value}
                            onPress={() => setSortKey?.(value)}
                          >
                            {label}
                          </Chip>
                        ))}
                      </View>
                    </FilterSection>
                  </ScrollView>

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
                          clearAllFilters?.();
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
                        onPress={() => setFiltersOpen?.(false)}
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
              ad?.title || (ad?.titleKey ? t(ad.titleKey) : t('recommendationModal.sponsoredTitle'));
            const adSubtitle =
              ad?.subtitle ||
              (ad?.subtitleKey ? t(ad.subtitleKey) : t('recommendationModal.sponsoredSubtitle'));
            const adLink = ad?.link || (ad?.linkKey ? t(ad.linkKey) : '');
            const adCta =
              ad?.ctaText || (ad?.ctaTextKey ? t(ad.ctaTextKey) : t('recommendationModal.sponsoredCta'));
            const adLabel =
              ad?.label || (ad?.labelKey ? t(ad.labelKey) : t('recommendationModal.sponsoredLabel'));
            const adImage = ad?.image || null;
            const adSource = typeof adImage === 'string' ? { uri: adImage } : adImage;

            return (
              <View style={{ width: '100%' }}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: 12,
                    borderRadius: 12,
                    borderWidth: 1,
                    marginBottom: 8,
                    backgroundColor: theme.card,
                    borderColor: theme.line,
                  }}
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
                      <Text style={{ fontSize: 16, fontWeight: '700', color: theme.text }} numberOfLines={1}>
                        {adTitle}
                      </Text>
                    )}
                    {!!adSubtitle && (
                      <Text style={{ color: theme.sub, marginTop: 4, fontSize: 12 }} numberOfLines={2}>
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

          const id = item?.id;
          const cardName = item?.cardName || item?.name || t('common.unnamed');
          const mapped = {
            ...item,
            name: cardName,
            image: item?.image || item?.coverUrl || item?.imageUrl || '',
            collectionType: 'cards',
          };

          return (
            <CardItem
              item={mapped}
              isComics={false}
              collectionTypeOverride="cards"
              mode={viewMode}
              theme={theme}
              isFav={favSet.has(id)}
              onPress={() => {
                setSelected(id);
                setView('cardDetail');
              }}
              onToggleFav={() => onToggleFav?.(id)}
            />
          );
        }}
        ItemSeparatorComponent={viewMode === 'list' ? () => <View style={{ height: 12 }} /> : undefined}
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
                    onPress={() => {
                      onClearSearch?.();
                      if (hasActiveFilters) clearAllFilters?.();
                    }}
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
                <Feather name="layers" size={42} color={theme.sub} style={{ marginBottom: 12 }} />
                <Text
                  style={{
                    color: theme.sub,
                    fontSize: 18,
                    fontWeight: '700',
                    textAlign: 'center',
                    marginBottom: 8,
                  }}
                >
                  {t('empty.cards.title', { defaultValue: 'No cards yet' })}
                </Text>
                <Text
                  style={{ color: theme.sub, fontSize: 15, textAlign: 'center', marginBottom: 16 }}
                >
                  {t('empty.cards.body', { defaultValue: 'Add your first card to start your collection.' })}
                </Text>
                <View style={{ width: '100%', maxWidth: 260 }}>
                  <AnimatedPressable
                    onPress={() => openWriteView('addCard')}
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
                        {t('actions.addCard', { defaultValue: 'Add Card' })}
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

