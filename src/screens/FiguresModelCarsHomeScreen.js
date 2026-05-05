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
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import AnimatedPressable from '../components/AnimatedPressable';
import Chip from '../components/AppChip';
import FigureNews from '../components/FigureNews';
import MiniViewToggle from '../components/MiniViewToggle';
import ModelCarNewsStrip from '../components/ModelCarNewsStrip';
import PortfolioBanner from '../components/PortfolioBanner';
import CardItem from '../components/LibraryCardItem';
import Select, { SelectInput } from '../components/SelectModal';
import { FilterSection } from '../features/shared/components';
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

export default function FiguresModelCarsHomeScreen(props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const modalBottomPadding = 24 + Math.max(insets.bottom, 90);
  const { theme, collectionType } = props;
  const {
    searchOpen,
    showSummary,
    displayCcy,
    fx,
    favOnly,
    setFavOnly,
    yearMin,
    setYearMin,
    yearMax,
    setYearMax,
    sortKey,
    setSortKey,
    clearAllFilters,
    renderGridSkeleton,
    openWriteView,
    setSelected,
    setView,
    // Figures
    figNewsEnabled,
    figures,
    figuresFinal,
    figuresListData,
    viewModeFigures,
    setViewModeFigures,
    filtersOpenFig,
    setFiltersOpenFig,
    figBrandFilter,
    setFigBrandFilter,
    figLineFilter,
    setFigLineFilter,
    figSeriesFilter,
    setFigSeriesFilter,
    figCharacterFilter,
    setFigCharacterFilter,
    figScaleFilter,
    setFigScaleFilter,
    figCategoryFilter,
    setFigCategoryFilter,
    figMaterialFilter,
    setFigMaterialFilter,
    figConditionFilter,
    setFigConditionFilter,
    figPurchaseTypeFilter,
    setFigPurchaseTypeFilter,
    figBoxStateFilter,
    setFigBoxStateFilter,
    figAccessoryStateFilter,
    setFigAccessoryStateFilter,
    figShelfFilter,
    setFigShelfFilter,
    figBoxFilter,
    setFigBoxFilter,
    figFolderFilter,
    setFigFolderFilter,
    figureFavorites,
    toggleFigureFavorite,
    figureListPerfProps,
    showFiguresSkeleton,
    // Model cars
    modelCarsNewsEnabled,
    modelCars,
    modelCarsFinal,
    modelCarsListData,
    viewModeModelCars,
    setViewModeModelCars,
    filtersOpenMc,
    setFiltersOpenMc,
    mcBrandFilter,
    setMcBrandFilter,
    mcLineFilter,
    setMcLineFilter,
    mcSeriesFilter,
    setMcSeriesFilter,
    mcScaleFilter,
    setMcScaleFilter,
    mcCategoryFilter,
    setMcCategoryFilter,
    mcMaterialFilter,
    setMcMaterialFilter,
    mcConditionFilter,
    setMcConditionFilter,
    mcCardStateFilter,
    setMcCardStateFilter,
    mcPurchaseTypeFilter,
    setMcPurchaseTypeFilter,
    mcShelfFilter,
    setMcShelfFilter,
    mcBoxFilter,
    setMcBoxFilter,
    mcFolderFilter,
    setMcFolderFilter,
    modelCarFavorites,
    toggleModelCarFav,
    modelCarListPerfProps,
    showModelCarsSkeleton,
  } = props;

  if (!theme || (collectionType !== 'figures' && collectionType !== 'modelcars')) {
    return <View />;
  }

  const backgroundSource = theme?.comicsLibraryBackground;

  const content = (
    <View style={{ flex: 1, position: 'relative' }}>
      {collectionType === 'figures' && (
        <>
          <FlatList
            data={viewModeFigures === 'list' ? figuresListData : figuresFinal}
            key={
              viewModeFigures === 'list'
                ? 'fig-list'
                : viewModeFigures === 'grid'
                  ? 'fig-grid'
                  : 'fig-covers'
            }
            numColumns={viewModeFigures === 'grid' ? 2 : viewModeFigures === 'covers' ? 3 : 1}
            columnWrapperStyle={
              viewModeFigures === 'list' ? undefined : { gap: 12, paddingVertical: 6 }
            }
            keyExtractor={(it, idx) =>
              it?.__type === 'libraryAd'
                ? `library-ad-${it.id || 'default'}`
                : String(it?.id ?? `figure-${idx}`)
            }
            contentContainerStyle={{ paddingBottom: 90, paddingHorizontal: 16 }}
            {...figureListPerfProps}
            ListHeaderComponent={() => (
              <View>
                {/* === FIGURE NEWS: ÜSTTE === */}
                {figNewsEnabled && !searchOpen && collectionType === 'figures' && (
                  <FigureNews theme={theme} />
                )}
                {!figNewsEnabled || searchOpen ? <View style={{ height: 10 }} /> : null}
                <View style={{ height: 10 }} />

                {showSummary && (
                  <PortfolioBanner list={figures} displayCcy={displayCcy} theme={theme} fx={fx} />
                )}

                {/* Üst araç çubuğu: Filtreler + görünüm toggle */}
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
                    active={filtersOpenFig}
                    onPress={() => setFiltersOpenFig((v) => !v)}
                  >
                    {filtersOpenFig ? `${t('filters.title')} ^` : `${t('filters.title')} v`}
                  </Chip>

                  <MiniViewToggle
                    mode={viewModeFigures}
                    onChange={setViewModeFigures}
                    theme={theme}
                  />
                </View>

                {/* Filtre modali */}
                {filtersOpenFig && (
                  <Modal
                    visible={filtersOpenFig}
                    animationType="slide"
                    onRequestClose={() => setFiltersOpenFig(false)}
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
                          {t('filters.figures.title')}
                        </Text>
                        <Pressable onPress={() => setFiltersOpenFig(false)}>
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
                          <Chip
                            theme={theme}
                            active={favOnly}
                            onPress={() => setFavOnly((v) => !v)}
                          >
                            {t('bottomBar.favorites')}
                          </Chip>
                        </FilterSection>

                        {/* 2) Marka */}
                        <FilterSection title={t('figureForm.fields.brand')} theme={theme}>
                          <SelectInput
                            value={figBrandFilter}
                            onChange={setFigBrandFilter}
                            options={[
                              ...new Set(
                                ensureArray(figures)
                                  .map((it) => it.brand)
                                  .filter(Boolean)
                              ),
                            ]}
                            placeholder={t('filters.brand.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 3) Seri (Line) */}
                        <FilterSection title={t('figureForm.fields.line')} theme={theme}>
                          <SelectInput
                            value={figLineFilter}
                            onChange={setFigLineFilter}
                            options={[
                              ...new Set(
                                ensureArray(figures)
                                  .map((it) => it.line)
                                  .filter(Boolean)
                              ),
                            ]}
                            placeholder={t('filters.line.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 4) Seri (Series) */}
                        <FilterSection title={t('details.figures.fields.series')} theme={theme}>
                          <SelectInput
                            value={figSeriesFilter}
                            onChange={setFigSeriesFilter}
                            options={[
                              ...new Set(
                                ensureArray(figures)
                                  .map((it) => it.series)
                                  .filter(Boolean)
                              ),
                            ]}
                            placeholder={t('filters.series.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 5) Karakter */}
                        <FilterSection title={t('details.figures.fields.character')} theme={theme}>
                          <SelectInput
                            value={figCharacterFilter}
                            onChange={setFigCharacterFilter}
                            options={[
                              ...new Set(
                                ensureArray(figures)
                                  .map((it) => it.character)
                                  .filter(Boolean)
                              ),
                            ]}
                            placeholder={t('filters.character.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 6) Ölçek */}
                        <FilterSection title={t('figureForm.fields.scale')} theme={theme}>
                          <SelectInput
                            value={figScaleFilter}
                            onChange={setFigScaleFilter}
                            options={[
                              ...new Set(
                                ensureArray(figures)
                                  .map((it) => it.scale)
                                  .filter(Boolean)
                              ),
                            ]}
                            placeholder={t('filters.scale.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 7) Kategori */}
                        <FilterSection title={t('figureForm.fields.category')} theme={theme}>
                          <SelectInput
                            value={figCategoryFilter}
                            onChange={setFigCategoryFilter}
                            options={[
                              ...new Set(
                                ensureArray(figures)
                                  .map((it) => it.category)
                                  .filter(Boolean)
                              ),
                            ]}
                            placeholder={t('filters.category.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 8) Materyal */}
                        <FilterSection title={t('figureForm.fields.material')} theme={theme}>
                          <SelectInput
                            value={figMaterialFilter}
                            onChange={setFigMaterialFilter}
                            options={[
                              ...new Set(
                                ensureArray(figures)
                                  .map((it) => it.material)
                                  .filter(Boolean)
                              ),
                            ]}
                            placeholder={t('filters.material.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 9) Durum */}
                        <FilterSection title={t('figureForm.fields.condition')} theme={theme}>
                          <SelectInput
                            value={figConditionFilter}
                            onChange={setFigConditionFilter}
                            options={[
                              ...new Set(
                                ensureArray(figures)
                                  .map((it) => it.condition)
                                  .filter(Boolean)
                              ),
                            ]}
                            placeholder={t('filters.condition.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 10) Satın Alma Türü */}
                        <FilterSection title={t('figureForm.fields.purchaseType')} theme={theme}>
                          <SelectInput
                            value={figPurchaseTypeFilter}
                            onChange={setFigPurchaseTypeFilter}
                            options={[
                              ...new Set(
                                ensureArray(figures)
                                  .map((it) => it.purchaseType)
                                  .filter(Boolean)
                              ),
                            ]}
                            placeholder={t('filters.purchaseType.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 11) Kutu Durumu */}
                        <FilterSection title={t('figureForm.fields.boxState')} theme={theme}>
                          <SelectInput
                            value={figBoxStateFilter}
                            onChange={setFigBoxStateFilter}
                            options={[
                              ...new Set(
                                ensureArray(figures)
                                  .map((it) => it.boxState)
                                  .filter(Boolean)
                              ),
                            ]}
                            placeholder={t('filters.boxState.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 12) Aksesuar Durumu */}
                        <FilterSection title={t('figureForm.fields.accessoryState')} theme={theme}>
                          <SelectInput
                            value={figAccessoryStateFilter}
                            onChange={setFigAccessoryStateFilter}
                            options={[
                              ...new Set(
                                ensureArray(figures)
                                  .map((it) => it.accessoryState)
                                  .filter(Boolean)
                              ),
                            ]}
                            placeholder={t('filters.accessoryState.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 13) Konum (Raf/Kutu/Klasör) */}
                        <FilterSection title={t('details.sections.location')} theme={theme}>
                          <View style={{ gap: 10 }}>
                            <SelectInput
                              value={figShelfFilter}
                              onChange={setFigShelfFilter}
                              options={[
                                ...new Set(
                                  ensureArray(figures)
                                    .map((it) => it.locationShelf)
                                    .filter(Boolean)
                                ),
                              ]}
                              placeholder={t('filters.location.shelf.all')}
                              theme={theme}
                              allowCustom={true}
                            />
                            <SelectInput
                              value={figBoxFilter}
                              onChange={setFigBoxFilter}
                              options={[
                                ...new Set(
                                  ensureArray(figures)
                                    .map((it) => it.locationBox)
                                    .filter(Boolean)
                                ),
                              ]}
                              placeholder={t('filters.location.box.all')}
                              theme={theme}
                              allowCustom={true}
                            />
                            <SelectInput
                              value={figFolderFilter}
                              onChange={setFigFolderFilter}
                              options={[
                                ...new Set(
                                  ensureArray(figures)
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

                        {/* 14) Sıralama */}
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
                            onPress={() => setFiltersOpenFig(false)}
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
                                style={[
                                  ss.btnText,
                                  { color: theme.primaryText, letterSpacing: 0.2 },
                                ]}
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
                  (ad?.subtitleKey
                    ? t(ad.subtitleKey)
                    : t('recommendationModal.sponsoredSubtitle'));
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
                      style={[
                        styles.rowCard,
                        { backgroundColor: theme.card, borderColor: theme.line },
                      ]}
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

              return (
                <CardItem
                  item={item}
                  isComics={false}
                  collectionTypeOverride="figures"
                  mode={viewModeFigures}
                  theme={theme}
                  isFav={ensureArray(figureFavorites).includes(item.id)}
                  onPress={() => {
                    setSelected(item.id);
                    setView('figureDetail');
                  }}
                  onToggleFav={() => toggleFigureFavorite(item.id)}
                />
              );
            }}
            ItemSeparatorComponent={
              viewModeFigures === 'list' ? () => <View style={{ height: 12 }} /> : undefined
            }
            ListEmptyComponent={() => (
              <View style={{ alignItems: 'center', marginTop: 20, paddingHorizontal: 24 }}>
                {Array.isArray(figures) && figures.length > 0 ? (
                  <>
                    <Feather
                      name="search"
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
                            style={[
                              ss.btnText,
                              { color: theme.text, fontWeight: '700', fontSize: 16 },
                            ]}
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
                      name="package"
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
                      {t('empty.figures.title')}
                    </Text>
                    <Text
                      style={{
                        color: theme.sub,
                        fontSize: 15,
                        textAlign: 'center',
                        marginBottom: 16,
                      }}
                    >
                      {t('empty.figures.body')}
                    </Text>
                    <View style={{ width: '100%', maxWidth: 260 }}>
                      <AnimatedPressable
                        onPress={() => openWriteView('addFigure')}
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
                                marginLeft: 8,
                                flexShrink: 1,
                              },
                            ]}
                          >
                            {t('actions.addFigure')}
                          </Text>
                        </View>
                      </AnimatedPressable>
                    </View>
                  </>
                )}
              </View>
            )}
          />
          {showFiguresSkeleton && (viewModeFigures === 'grid' || viewModeFigures === 'covers') && (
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
              {renderGridSkeleton(viewModeFigures)}
            </View>
          )}
        </>
      )}

      {collectionType === 'modelcars' && (
        <>
          <FlatList
            data={viewModeModelCars === 'list' ? modelCarsListData : modelCarsFinal}
            key={
              viewModeModelCars === 'list'
                ? 'mc-list'
                : viewModeModelCars === 'grid'
                  ? 'mc-grid'
                  : 'mc-covers'
            }
            numColumns={viewModeModelCars === 'grid' ? 2 : viewModeModelCars === 'covers' ? 3 : 1}
            columnWrapperStyle={
              viewModeModelCars === 'list' ? undefined : { gap: 12, paddingVertical: 6 }
            }
            keyExtractor={(it, idx) =>
              it?.__type === 'libraryAd'
                ? `library-ad-${it.id || 'default'}`
                : String(it?.id ?? `modelcar-${idx}`)
            }
            contentContainerStyle={{ paddingBottom: 90, paddingHorizontal: 16 }}
            {...modelCarListPerfProps}
            ListHeaderComponent={() => (
              <View>
                {/* === MODEL CAR NEWS: ÜSTTE === */}
                {modelCarsNewsEnabled && !searchOpen && collectionType === 'modelcars' && (
                  <ModelCarNewsStrip theme={theme} />
                )}
                {!modelCarsNewsEnabled || searchOpen ? <View style={{ height: 10 }} /> : null}

                {/* === PORTFOLIO BANNER === */}
                <View style={{ height: 10 }} />

                {showSummary && (
                  <PortfolioBanner list={modelCars} displayCcy={displayCcy} theme={theme} fx={fx} />
                )}

                {/* Üst araç çubuğu: Filtreler + görünüm toggle */}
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
                    active={filtersOpenMc}
                    onPress={() => setFiltersOpenMc((v) => !v)}
                  >
                    {filtersOpenMc ? `${t('filters.title')} ^` : `${t('filters.title')} v`}
                  </Chip>

                  <MiniViewToggle
                    mode={viewModeModelCars}
                    onChange={setViewModeModelCars}
                    theme={theme}
                  />
                </View>

                {/* Filtre modalı */}
                {filtersOpenMc && (
                  <Modal
                    visible={filtersOpenMc}
                    animationType="slide"
                    onRequestClose={() => setFiltersOpenMc(false)}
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
                          {t('filters.modelCars.title')}
                        </Text>
                        <Pressable onPress={() => setFiltersOpenMc(false)}>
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
                          <Chip
                            theme={theme}
                            active={favOnly}
                            onPress={() => setFavOnly((v) => !v)}
                          >
                            {t('bottomBar.favorites')}
                          </Chip>
                        </FilterSection>

                        {/* 2) Marka */}
                        <FilterSection title={t('modelCarForm.fields.brand')} theme={theme}>
                          <Select
                            value={mcBrandFilter}
                            onChange={setMcBrandFilter}
                            options={[...new Set(modelCars.map((it) => it.brand).filter(Boolean))]}
                            placeholder={t('filters.brand.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 3) Seri */}
                        <FilterSection title={t('modelCarForm.fields.line')} theme={theme}>
                          <Select
                            value={mcLineFilter}
                            onChange={setMcLineFilter}
                            options={[...new Set(modelCars.map((it) => it.line).filter(Boolean))]}
                            placeholder={t('filters.line.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 4) Seri */}
                        <FilterSection title={t('modelCarForm.fields.series')} theme={theme}>
                          <Select
                            value={mcSeriesFilter}
                            onChange={setMcSeriesFilter}
                            options={[...new Set(modelCars.map((it) => it.series).filter(Boolean))]}
                            placeholder={t('filters.series.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 5) Yıl Aralığı */}
                        <FilterSection title={t('modelCarForm.fields.year')} theme={theme}>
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

                        {/* 6) Ölçek */}
                        <FilterSection title={t('modelCarForm.fields.scale')} theme={theme}>
                          <SelectInput
                            value={mcScaleFilter}
                            onChange={setMcScaleFilter}
                            options={['1:64', '1:43', '1:24', '1:18', '1:10', 'Diğer']}
                            placeholder={t('filters.scale.all')}
                            theme={theme}
                          />
                        </FilterSection>

                        {/* 7) Kategori */}
                        <FilterSection title={t('modelCarForm.fields.category')} theme={theme}>
                          <Select
                            value={mcCategoryFilter}
                            onChange={setMcCategoryFilter}
                            options={[
                              ...new Set(modelCars.map((it) => it.category).filter(Boolean)),
                            ]}
                            placeholder={t('filters.category.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 8) Materyal */}
                        <FilterSection title={t('modelCarForm.fields.material')} theme={theme}>
                          <SelectInput
                            value={mcMaterialFilter}
                            onChange={setMcMaterialFilter}
                            options={['Diecast', 'Plastik', 'Metal + Plastik', 'Reçine']}
                            placeholder={t('filters.material.all')}
                            theme={theme}
                          />
                        </FilterSection>

                        {/* 9) Durum */}
                        <FilterSection title={t('modelCarForm.fields.condition')} theme={theme}>
                          <Select
                            value={mcConditionFilter}
                            onChange={setMcConditionFilter}
                            options={[
                              ...new Set(modelCars.map((it) => it.condition).filter(Boolean)),
                            ]}
                            placeholder={t('filters.condition.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 10) Kart Durumu */}
                        <FilterSection title={t('modelCarForm.fields.cardState')} theme={theme}>
                          <Select
                            value={mcCardStateFilter}
                            onChange={setMcCardStateFilter}
                            options={[
                              ...new Set(modelCars.map((it) => it.cardState).filter(Boolean)),
                            ]}
                            placeholder={t('filters.cardState.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 11) Satın Alma Türü */}
                        <FilterSection title={t('modelCarForm.fields.purchaseType')} theme={theme}>
                          <Select
                            value={mcPurchaseTypeFilter}
                            onChange={setMcPurchaseTypeFilter}
                            options={[
                              ...new Set(modelCars.map((it) => it.purchaseType).filter(Boolean)),
                            ]}
                            placeholder={t('filters.purchaseType.all')}
                            theme={theme}
                            allowCustom={true}
                          />
                        </FilterSection>

                        {/* 12) Konum (Raf/Kutu/Klasör) */}
                        <FilterSection title={t('details.sections.location')} theme={theme}>
                          <View style={{ gap: 10 }}>
                            <SelectInput
                              value={mcShelfFilter}
                              onChange={setMcShelfFilter}
                              options={[
                                ...new Set(
                                  ensureArray(modelCars)
                                    .map((it) => it.locationShelf)
                                    .filter(Boolean)
                                ),
                              ]}
                              placeholder={t('filters.location.shelf.all')}
                              theme={theme}
                              allowCustom={true}
                            />
                            <SelectInput
                              value={mcBoxFilter}
                              onChange={setMcBoxFilter}
                              options={[
                                ...new Set(
                                  ensureArray(modelCars)
                                    .map((it) => it.locationBox)
                                    .filter(Boolean)
                                ),
                              ]}
                              placeholder={t('filters.location.box.all')}
                              theme={theme}
                              allowCustom={true}
                            />
                            <SelectInput
                              value={mcFolderFilter}
                              onChange={setMcFolderFilter}
                              options={[
                                ...new Set(
                                  ensureArray(modelCars)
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

                        <FilterSection title={t('filters.sort')} theme={theme}>
                          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                            {[
                              ['date_desc', t('sort.date_desc')],
                              ['title_asc', t('sort.title_asc')],
                              ['year_desc', t('sort.year_desc')],
                              ['value_desc', t('sort.value_desc')],
                            ].map(([k, label]) => (
                              <Pressable
                                key={k}
                                onPress={() => setSortKey(k)}
                                style={[styles.pill, sortKey === k && styles.pillActive]}
                              >
                                <Text style={{ color: theme.text }}>{label}</Text>
                              </Pressable>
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
                            onPress={() => setFiltersOpenMc(false)}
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
                                style={[
                                  ss.btnText,
                                  { color: theme.primaryText, letterSpacing: 0.2 },
                                ]}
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
                  (ad?.subtitleKey
                    ? t(ad.subtitleKey)
                    : t('recommendationModal.sponsoredSubtitle'));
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
                      style={[
                        styles.rowCard,
                        { backgroundColor: theme.card, borderColor: theme.line },
                      ]}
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

              return (
                <CardItem
                  item={item}
                  isComics={false}
                  collectionTypeOverride="modelcars"
                  mode={viewModeModelCars}
                  theme={theme}
                  isFav={modelCarFavorites.includes(item.id)}
                  onPress={() => {
                    setSelected(item.id);
                    setView('modelcarDetail');
                  }}
                  onToggleFav={() => toggleModelCarFav(item.id)}
                />
              );
            }}
            ListEmptyComponent={() => (
              <View style={{ alignItems: 'center', marginTop: 20, paddingHorizontal: 24 }}>
                {Array.isArray(modelCars) && modelCars.length > 0 ? (
                  <>
                    <Feather
                      name="search"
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
                            style={[
                              ss.btnText,
                              { color: theme.text, fontWeight: '700', fontSize: 16 },
                            ]}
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
                      name="truck"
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
                      {t('empty.modelcars.title')}
                    </Text>
                    <Text
                      style={{
                        color: theme.sub,
                        fontSize: 15,
                        textAlign: 'center',
                        marginBottom: 16,
                      }}
                    >
                      {t('empty.modelcars.body')}
                    </Text>
                    <View style={{ width: '100%', maxWidth: 260 }}>
                      <AnimatedPressable
                        onPress={() => openWriteView('addModelCar')}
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
                            {t('actions.addModelCar')}
                          </Text>
                        </View>
                      </AnimatedPressable>
                    </View>
                  </>
                )}
              </View>
            )}
            ItemSeparatorComponent={
              viewModeModelCars === 'list' ? () => <View style={{ height: 12 }} /> : undefined
            }
          />
          {showModelCarsSkeleton &&
            (viewModeModelCars === 'grid' || viewModeModelCars === 'covers') && (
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
                {renderGridSkeleton(viewModeModelCars)}
              </View>
            )}
        </>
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
