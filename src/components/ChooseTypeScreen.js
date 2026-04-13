import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { Image as ExpoImage } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppStore } from '../store/slices/appSlice';
import { useComicsStore } from '../store/slices/comicsSlice';
import { useCardsStore } from '../store/slices/cardsSlice';
import { useFiguresStore } from '../store/slices/figuresSlice';
import { useMangaStore } from '../store/slices/mangaSlice';
import { useModelCarsStore } from '../store/slices/modelCarsSlice';
import { fmtMoney, valueInCurrency } from '../utils/currency';

const gateLogoImage = require('../../assets/images/gate-logo.png');
const screenBackground = require('../../assets/images/signin-bg-4.png');
const cardBackgroundComics = require('../../assets/images/choose_screen_back1.png');
const cardBackgroundFigures = require('../../assets/images/choose_screen_back2.png');
const cardBackgroundManga = require('../../assets/images/choose_screen_back3.png');
const cardBackgroundModelCars = require('../../assets/images/choose_screen_back4.png');
const cardBackgroundCards = require('../../assets/images/choose_screen_back2.png');

function isSoftDeleted(item) {
  const deletedAt = Number(item?.deletedAt || item?.deleted_at || 0);
  return Number.isFinite(deletedAt) && deletedAt > 0;
}

function activeItems(items) {
  return (Array.isArray(items) ? items : []).filter(
    (it) => it && typeof it === 'object' && !isSoftDeleted(it)
  );
}

function sumValue(items, ccy, fx) {
  return activeItems(items).reduce((sum, it) => sum + valueInCurrency(it, ccy, fx), 0);
}

function CollectionCard({
  title,
  subtitle,
  badgeText,
  badgeColor,
  iconName,
  backgroundSource,
  overlayColor,
  titleShadow,
  onPress,
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed ? { opacity: 0.92, transform: [{ scale: 0.995 }] } : null,
      ]}
    >
      <ExpoImage
        source={backgroundSource}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={180}
      />
      <View style={[StyleSheet.absoluteFill, styles.cardDim]} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: overlayColor || 'transparent' }]} />

      <View style={styles.cardBadgeWrap}>
        <View style={[styles.cardBadge, { backgroundColor: badgeColor }]}>
          <Text style={styles.cardBadgeText}>{badgeText}</Text>
        </View>
      </View>

      <View style={styles.cardInner}>
        <View style={styles.cardIconWrap}>
          <Feather name={iconName} size={28} color="#ffffff" />
        </View>
        <View style={styles.cardTextWrap}>
          <Text
            style={[styles.cardTitle, titleShadow ? styles.cardTitleShadow : null]}
            numberOfLines={1}
          >
            {title}
          </Text>
          <Text
            style={[styles.cardSubtitle, titleShadow ? styles.cardSubtitleShadow : null]}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function ChooseTypeScreen({
  profileName,
  cloudConnected,
  cloudCtaDismissed,
  quickSummary,
  onDismissCloudCta,
  onSignIn,
  onSetProfileName,
  onSelectComics,
  onSelectManga,
  onSelectFigures,
  onSelectModelCars,
  onSelectCards,
}) {
  const { t } = useTranslation();
  const cleanName = typeof profileName === 'string' ? profileName.trim() : '';
  const greetingName = cleanName ? cleanName.split(' ').filter(Boolean)[0] : '';
  const greetingText = greetingName
    ? `${t('profile.greeting', { name: greetingName })}!`
    : `${t('profile.card.greeting')}!`;

  const fx = useAppStore((s) => s.fx);
  const displayCcy = useAppStore((s) => s.displayCcy || 'TRY');

  const comics = useComicsStore((s) => s.collection);
  const cards = useCardsStore((s) => s.cards);
  const manga = useMangaStore((s) => s.manga);
  const figures = useFiguresStore((s) => s.figures);
  const modelCars = useModelCarsStore((s) => s.modelCars);

  const localComicsCount = activeItems(comics).length;
  const localCardsCount = activeItems(cards).length;
  const localMangaCount = activeItems(manga).length;
  const localFiguresCount = activeItems(figures).length;
  const localModelCarsCount = activeItems(modelCars).length;
  const localTotalCount =
    localComicsCount + localCardsCount + localMangaCount + localFiguresCount + localModelCarsCount;

  const localEstimatedValue =
    sumValue(comics, displayCcy, fx) +
    sumValue(cards, displayCcy, fx) +
    sumValue(manga, displayCcy, fx) +
    sumValue(figures, displayCcy, fx) +
    sumValue(modelCars, displayCcy, fx);

  const quickCounts =
    quickSummary?.counts && typeof quickSummary.counts === 'object' ? quickSummary.counts : null;
  const hasQuickCounts =
    !!quickCounts &&
    ['comics', 'figures', 'manga', 'modelCars'].every((k) => Number.isFinite(Number(quickCounts[k])));
  const useQuickSummary = hasQuickCounts && localTotalCount === 0;

  const comicsCount = useQuickSummary ? Number(quickCounts.comics || 0) : localComicsCount;
  const cardsCount = useQuickSummary ? Number(quickCounts?.cards || 0) : localCardsCount;
  const figuresCount = useQuickSummary ? Number(quickCounts.figures || 0) : localFiguresCount;
  const mangaCount = useQuickSummary ? Number(quickCounts.manga || 0) : localMangaCount;
  const modelCarsCount = useQuickSummary
    ? Number(quickCounts.modelCars || 0)
    : localModelCarsCount;
  const totalCount = comicsCount + cardsCount + figuresCount + mangaCount + modelCarsCount;

  const quickTotal =
    useQuickSummary && quickSummary?.totalsByCurrency
      ? Number(quickSummary.totalsByCurrency?.[displayCcy] || 0)
      : 0;
  const estimatedValue = useQuickSummary ? quickTotal : localEstimatedValue;
  const estimatedValueLabel = fmtMoney(estimatedValue, displayCcy);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <ExpoImage
        source={screenBackground}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        blurRadius={2}
        transition={180}
      />
      <View style={[StyleSheet.absoluteFill, styles.screenOverlay]} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <ExpoImage source={gateLogoImage} style={styles.gateLogo} contentFit="contain" />
          <Text style={styles.greeting} numberOfLines={1}>
            {greetingText}
          </Text>

          <Text style={styles.summaryLine} numberOfLines={1}>
            {t('chooseType.totalCollectionPrefix')}{' '}
            <Text style={styles.summaryHighlight}>
              {t('chooseType.itemsCount', { count: totalCount })}
            </Text>
            {' / '}
            <Text style={styles.summaryHighlight}>{estimatedValueLabel}</Text>{' '}
            {t('chooseType.estValueSuffix')}
          </Text>
        </View>

        <View style={{ height: 30 }} />

        <View style={styles.bottom}>
          <Text style={styles.chooseTitle}>{t('chooseType.title')}</Text>

          <View style={styles.cardStack}>
            <CollectionCard
              title={t('menu.type.comics')}
              subtitle={t('chooseType.comics.subtitle')}
              badgeText={t('chooseType.itemsCount', { count: comicsCount })}
              badgeColor="#2563eb"
              iconName="book-open"
              backgroundSource={cardBackgroundComics}
              overlayColor="rgba(37, 99, 235, 0.20)"
              titleShadow
              onPress={onSelectComics}
            />
            <CollectionCard
              title={t('menu.type.cards')}
              subtitle={t('chooseType.cards.subtitle')}
              badgeText={t('chooseType.itemsCount', { count: cardsCount })}
              badgeColor="#f59e0b"
              iconName="layers"
              backgroundSource={cardBackgroundCards}
              overlayColor="rgba(245, 158, 11, 0.20)"
              titleShadow
              onPress={onSelectCards}
            />
            <CollectionCard
              title={t('menu.type.figures')}
              subtitle={t('chooseType.figures.subtitle')}
              badgeText={t('chooseType.itemsCount', { count: figuresCount })}
              badgeColor="#7c3aed"
              iconName="package"
              backgroundSource={cardBackgroundFigures}
              overlayColor="rgba(124, 58, 237, 0.22)"
              titleShadow
              onPress={onSelectFigures}
            />
            <CollectionCard
              title={t('menu.type.manga')}
              subtitle={t('chooseType.manga.subtitle')}
              badgeText={t('chooseType.itemsCount', { count: mangaCount })}
              badgeColor="#059669"
              iconName="book"
              backgroundSource={cardBackgroundManga}
              overlayColor="rgba(5, 150, 105, 0.18)"
              titleShadow
              onPress={onSelectManga}
            />
            <CollectionCard
              title={t('menu.type.modelcars')}
              subtitle={t('chooseType.modelcars.subtitle')}
              badgeText={t('chooseType.itemsCount', { count: modelCarsCount })}
              badgeColor="#ef4444"
              iconName="truck"
              backgroundSource={cardBackgroundModelCars}
              overlayColor="rgba(239, 68, 68, 0.18)"
              titleShadow
              onPress={onSelectModelCars}
            />
          </View>

          {!cloudConnected && !cloudCtaDismissed && (
            <View style={styles.cloudCard}>
              <View style={styles.cloudTopRow}>
                <Text style={styles.cloudTitle} numberOfLines={1}>
                  {t('cloud.connectInfo.title')}
                </Text>
                <Pressable
                  onPress={onDismissCloudCta}
                  style={({ pressed }) => ({ padding: 8, opacity: pressed ? 0.7 : 1 })}
                  accessibilityLabel={t('common.close')}
                >
                  <Text style={styles.cloudClose}>×</Text>
                </Pressable>
              </View>
              <Text style={styles.cloudMessage}>{t('cloud.connectInfo.message')}</Text>
              <View style={styles.cloudActions}>
                <Pressable
                  onPress={onSignIn}
                  style={({ pressed }) => [styles.cloudPrimary, pressed ? { opacity: 0.9 } : null]}
                >
                  <Text style={styles.cloudPrimaryText}>{t('cloud.connectInfo.action')}</Text>
                </Pressable>
                <Pressable
                  onPress={onSetProfileName}
                  style={({ pressed }) => [
                    styles.cloudSecondary,
                    pressed ? { opacity: 0.9 } : null,
                  ]}
                >
                  <Text style={styles.cloudSecondaryText}>
                    {cleanName ? t('onboarding.editName') : t('onboarding.setName')}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0b0d11' },
  screenOverlay: { backgroundColor: 'rgba(0, 0, 0, 0.44)' },
  scrollContent: { flexGrow: 1, paddingBottom: 24 },

  header: { paddingHorizontal: 22, paddingTop: 8 },
  appRow: { flexDirection: 'row', alignItems: 'center' },
  appTitle: { color: '#ffffff', fontWeight: '700', fontSize: 16, letterSpacing: -0.2 },

  gateLogo: {
    width: 220,
    height: 160,
    alignSelf: 'center',
    marginTop: 30,
    marginBottom: -2,
  },
  greeting: { color: '#ffffff', marginTop: 35, fontSize: 20, fontWeight: '900' },
  summaryLine: { marginTop: 8, color: 'rgba(255,255,255,0.68)', fontSize: 13 },
  summaryHighlight: { color: '#38bdf8', fontWeight: '900' },

  bottom: { paddingHorizontal: 16, paddingBottom: 12 },
  chooseTitle: {
    color: 'rgba(255,255,255,0.92)',
    fontWeight: '900',
    fontSize: 18,
    marginBottom: 12,
  },
  cardStack: { gap: 14 },

  card: {
    width: '100%',
    height: 96,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  cardDim: { backgroundColor: 'rgba(0,0,0,0.34)' },
  cardBadgeWrap: { position: 'absolute', right: 12, bottom: 12, zIndex: 2 },
  cardBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  cardBadgeText: { color: '#ffffff', fontWeight: '900', fontSize: 12 },
  cardInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  cardIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextWrap: { flex: 1 },
  cardTitle: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 20,
    letterSpacing: 0.2,
    textTransform: 'uppercase',
  },
  cardTitleShadow: {
    textShadowColor: 'rgb(0, 0, 0)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
  },
  cardSubtitle: {
    color: 'rgb(255, 255, 255)',
    marginTop: 2,
    fontSize: 13,
    fontWeight: '700',
  },

  cardSubtitleShadow: {
    textShadowColor: 'rgb(0, 0, 0)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  cloudCard: {
    marginTop: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    padding: 14,
  },
  cloudTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cloudTitle: { color: '#ffffff', fontWeight: '900', fontSize: 16, marginRight: 10, flex: 1 },
  cloudClose: { color: 'rgba(255,255,255,0.72)', fontWeight: '900', fontSize: 18 },
  cloudMessage: { color: 'rgba(255,255,255,0.72)', marginTop: 6, lineHeight: 18 },
  cloudActions: { marginTop: 12, gap: 10 },
  cloudPrimary: {
    width: '100%',
    borderRadius: 14,
    backgroundColor: '#38bdf8',
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  cloudPrimaryText: { color: '#071019', fontWeight: '900' },
  cloudSecondary: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(0,0,0,0.22)',
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  cloudSecondaryText: { color: '#ffffff', fontWeight: '900' },
});
