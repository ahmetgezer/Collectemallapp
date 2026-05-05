/* eslint-disable no-unused-vars */
// Avoid depending on MM_BAD_RE global; local helper
function isBadTranslation(s) {
  return (
    typeof s === 'string' &&
    /(MYMEMORY\s+WARNING|PLEASE\s|INVALID|QUOTA|LIMIT|BLOCK|CONTACT)/i.test(s)
  );
}
// src/components/NewsRail.js
import { useEffect, useState } from 'react';
import { FlatList, Image, Linking, Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { getNewsAds } from '../services/newsAds';

export default function NewsRail({
  theme,
  items = [],
  loading,
  onRefresh,
  collectionType = 'comics',
}) {
  const { t } = useTranslation();
  const [ads, setAds] = useState([]);

  useEffect(() => {
    let alive = true;
    getNewsAds(collectionType)
      .then((items) => {
        if (alive) setAds(items || []);
      })
      .catch(() => {
        if (alive) setAds([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  const sponsored = ads[0];
  const sponsoredItem = sponsored
    ? {
        id: sponsored.id || 'sponsor-1',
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
        image: sponsored.image,
        sponsored: true,
      }
    : null;

  const displayItems = [...items];
  if (sponsoredItem) {
    const insertIndex = displayItems.length >= 2 ? 2 : displayItems.length;
    displayItems.splice(insertIndex, 0, sponsoredItem);
  }
  if (loading) {
    return (
      <View style={{ padding: 12 }}>
        <Text style={{ color: theme.sub }}>{t('news.loading')}</Text>
      </View>
    );
  }

  if (!items || items.length === 0) {
    return (
      <View style={{ padding: 12 }}>
        <Text style={{ color: theme.sub }}>{t('news.none')}</Text>
      </View>
    );
  }

  return (
    <FlatList
      horizontal
      data={displayItems}
      keyExtractor={(item, idx) => String(item?.id || item?.link || idx)}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ padding: 12 }}
      renderItem={({ item }) => {
        const rawImage = item?.image || item?.thumbnail || item?.thumb;
        const hasLocalImage = typeof rawImage === 'number' && Number.isInteger(rawImage);
        const hasRemoteImage = typeof rawImage === 'string' && rawImage.trim().length > 0;
        const imageSource = hasLocalImage ? rawImage : hasRemoteImage ? { uri: rawImage } : null;

        return (
          <Pressable
            onPress={() => item.link && Linking.openURL(item.link)}
            style={{
              marginRight: 12,
              padding: 10,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: theme.line,
              backgroundColor: theme.card,
              width: 220,
            }}
          >
            {!!item.sponsored && (
              <Text style={{ color: theme.sub, fontSize: 11, fontWeight: '700', marginBottom: 4 }}>
                {item?.label || (item?.labelKey ? t(item.labelKey) : t('news.sponsored'))}
              </Text>
            )}
            {!!imageSource && (
              <View
                style={{
                  width: '100%',
                  height: 100,
                  borderRadius: 10,
                  overflow: 'hidden',
                  marginBottom: 8,
                  backgroundColor: theme.line,
                }}
              >
                <Image
                  source={imageSource}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="cover"
                />
              </View>
            )}
            <Text
              style={{ color: theme.text, fontWeight: '700', marginBottom: 6 }}
              numberOfLines={2}
            >
              {item.title || t('news.noTitle')}
            </Text>
            {!!item.subtitle && (
              <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 4 }} numberOfLines={2}>
                {item.subtitle}
              </Text>
            )}
            {!!item.link && (
              <Text style={{ color: theme.sub, fontSize: 12 }} numberOfLines={1}>
                {item.link.replace(/^https?:\/\//, '').split('/')[0]}
              </Text>
            )}
          </Pressable>
        );
      }}
    />
  );
}

/*
function NewsRail({
  items = [],
  loading = false,
  onRefresh,
  theme,
  onOpenLink,
}) {
  // boş/başlık
  if (loading) {
    return (
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <Text style={{ color: theme.sub, fontSize: 12 }}>
          Haberler yükleniyor…
        </Text>
      </View>
    );
  }
  if (!Array.isArray(items) || items.length === 0) {
    return (
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <Text style={{ color: theme.sub, fontSize: 12 }}>
          Şimdilik haber yok. {onRefresh ? "Yenilemeyi deneyin." : ""}
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      horizontal
      data={items}
      keyExtractor={(item, idx) => String(item?.link || item?.title || idx)}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingVertical: 8,
        paddingRight: 8,
      }}
      ListHeaderComponent={
        <Pressable
          onPress={onRefresh}
          style={({ pressed }) => [
            { marginRight: 10, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <View
            style={{
              width: 46,
              height: 92,
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1,
              borderColor: theme.line,
              backgroundColor: theme.card,
            }}
          >
            <Text style={{ fontSize: 18 }}>↻</Text>
            <Text style={{ color: theme.sub, fontSize: 10, marginTop: 4 }}>
              Yenile
            </Text>
          </View>
        </Pressable>
      }
      renderItem={({ item }) => {
        // >>> HATA ÖNLEMESİ: item'ı 'it' olarak aliase ediyoruz
        const it = item || {};
        const host = (() => {
          try {
            return new URL(it.link).hostname.replace(/^www\./, "");
          } catch {
            return "";
          }
        })();

        return (
          <Pressable
            onPress={() =>
              it.link &&
              (onOpenLink ? onOpenLink(it.link) : Linking.openURL(it.link))
            }
            style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}
          >
            <View
              style={{
                width: 180,
                padding: 10,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: theme.line,
                backgroundColor: theme.card,
                marginRight: 10,
              }}
            >
              
              <View
                style={{
                  width: 112,
                  height: 72,
                  borderRadius: 10,
                  overflow: "hidden",
                  backgroundColor: theme.line,
                  marginBottom: 8,
                  alignSelf: "flex-start",
                }}
              >
                {it.thumb ? (
                  <Image
                    source={{ uri: it.thumb }}
                    style={{ width: "100%", height: "100%" }}
                    resizeMode="cover"
                  />
                ) : (
                  <View
                    style={{
                      flex: 1,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text style={{ color: theme.sub }}>📰</Text>
                  </View>
                )}
              </View>

              <Text
                numberOfLines={2}
                style={{ color: theme.text, fontWeight: "700" }}
              >
                {(it.trTitle && !isBadTranslation(it.trTitle)
                  ? it.trTitle
                  : it.title) || t('news.noTitle') }
              </Text>

          
              {!!host && (
                <Text
                  numberOfLines={1}
                  style={{ color: theme.sub, fontSize: 12, marginTop: 2 }}
                >
                  {host}
                </Text>
              )}
            </View>
          </Pressable>
        );
      }}
    />
  );
}*/
