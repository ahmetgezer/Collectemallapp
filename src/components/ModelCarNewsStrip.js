import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useModelCars } from '../features/modelcars/hooks/useModelCars';
import { getModelCarNews } from '../services/modelCarNews';
import { getNewsAds } from '../services/newsAds';
import { loadCreatorChannelNewsItems } from '../services/youtubeChannel';
import { personalizeNews } from '../utils/newsPersonalizer';
import { analyzeModelCarProfile } from '../utils/profileAnalyzer';

const CARD_HEIGHT = 140;
const CARD_WIDTH = 260;
const CARD_RADIUS = 10;
const REFRESH_WIDTH = 40;

export default function ModelCarNewsStrip({ theme }) {
  const { t } = useTranslation();
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const { modelCars } = useModelCars();
  const [ads, setAds] = useState([]);

  const profile = analyzeModelCarProfile(modelCars || []);
  const personalizationKeys = [
    'brand',
    'series',
    'scale',
    'category',
    'material',
    'color',
    'condition',
  ];

  async function refresh() {
    setLoading(true);
    try {
      const [data, adsData, creatorItems] = await Promise.all([
        getModelCarNews(),
        getNewsAds('modelcars'),
        loadCreatorChannelNewsItems(1),
      ]);
      const personalized = personalizeNews(data || [], profile, personalizationKeys);
      const merged = [...personalized];
      if (Array.isArray(creatorItems) && creatorItems.length > 0) {
        const insertIndex = merged.length >= 4 ? 4 : merged.length;
        merged.splice(insertIndex, 0, ...creatorItems);
      }
      setNews(merged);
      setAds(adsData || []);
    } catch (err) {
      setNews([]);
      setAds([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, [modelCars]);

  const displayNews = [...news];
  const sponsored = ads[0];
  const sponsoredItem = sponsored
    ? {
        id: sponsored.id || 'sponsor-modelcars',
        label: sponsored.label,
        labelKey: sponsored.labelKey,
        title:
          sponsored.title ||
          (sponsored.titleKey ? t(sponsored.titleKey) : t('news.sponsoredTitle')),
        subtitle:
          sponsored.subtitle ||
          (sponsored.subtitleKey ? t(sponsored.subtitleKey) : t('news.sponsoredSubtitle')),
        link:
          sponsored.link || (sponsored.linkKey ? t(sponsored.linkKey) : t('news.sponsoredLink')),
        source: sponsored.source || (sponsored.sourceKey ? t(sponsored.sourceKey) : sponsored.host),
        sponsored: true,
        thumbnail: sponsored.image,
      }
    : null;
  if (displayNews.length > 0 && sponsoredItem) {
    const insertIndex = displayNews.length >= 2 ? 2 : displayNews.length;
    displayNews.splice(insertIndex, 0, sponsoredItem);
  }

  return (
    <View style={{ paddingVertical: 8 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 0,
          gap: 12,
        }}
      >
        <Pressable
          onPress={refresh}
          style={({ pressed }) => [
            styles.refreshCard,
            {
              height: CARD_HEIGHT,
              width: REFRESH_WIDTH,
              borderColor: theme.line,
              backgroundColor: theme.bgAlt || theme.card,
            },
            pressed ? { opacity: 0.9 } : null,
          ]}
        >
          {loading ? (
            <ActivityIndicator color={theme.primary} />
          ) : (
            <View style={{ alignItems: 'center' }}>
              <Ionicons name="refresh" size={16} color={theme.sub} style={{ marginBottom: 6 }} />
              <Text style={{ color: theme.sub, fontSize: 10, fontWeight: '800' }}>
                {t('common.refresh')}
              </Text>
            </View>
          )}
        </Pressable>

        {displayNews.map((item, i) => {
          const rawImage = item?.thumbnail || item?.thumb;
          const hasLocalImage = typeof rawImage === 'number' && Number.isInteger(rawImage);
          const hasRemoteImage = typeof rawImage === 'string' && rawImage.trim().length > 0;
          const imageSource = hasLocalImage ? rawImage : hasRemoteImage ? { uri: rawImage } : null;
          const sourceText =
            item.source ||
            item.host ||
            item.link?.replace('https://', '').replace('http://', '').split('/')[0];

          return (
            <Pressable
              key={item.id ?? i}
              onPress={() => item.link && Linking.openURL(item.link)}
              style={({ pressed }) => [
                styles.newsCard,
                {
                  width: CARD_WIDTH,
                  height: CARD_HEIGHT,
                  borderColor: theme.line,
                  backgroundColor: theme.card,
                },
                pressed ? { transform: [{ scale: 0.995 }], opacity: 0.98 } : null,
              ]}
            >
              {imageSource ? (
                <Image source={imageSource} style={StyleSheet.absoluteFill} resizeMode="cover" />
              ) : (
                <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.line }]} />
              )}
              <View
                pointerEvents="none"
                style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(8, 8, 20, 0.45)' }]}
              />
              <View style={styles.newsTextWrap}>
                {!!item.sponsored && (
                  <Text style={[styles.sponsoredText, { color: '#E5E7EB' }]}>
                    {item?.label || (item?.labelKey ? t(item.labelKey) : t('news.sponsored'))}
                  </Text>
                )}
                {!!sourceText && (
                  <Text style={[styles.sourceText, { color: '#E5E7EB' }]} numberOfLines={1}>
                    {sourceText}
                  </Text>
                )}
                <Text style={[styles.titleText, { color: '#F9FAFB' }]} numberOfLines={2}>
                  {item.title}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  refreshCard: {
    borderWidth: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newsCard: {
    borderWidth: 1,
    borderRadius: CARD_RADIUS,
    overflow: 'hidden',
  },
  newsTextWrap: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 14,
  },
  sponsoredText: {
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 6,
  },
  sourceText: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  titleText: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 20,
  },
});
