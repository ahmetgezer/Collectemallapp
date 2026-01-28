import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Image, Linking, Pressable, Text, View } from 'react-native';

/* ============================================================
   TEK GÖRÜNÜM: NewsRail UI (tüm kategoriler için ortak)
   ============================================================ */
export function NewsRail({ items = [], loading, onRefresh, theme }) {
  const { t } = useTranslation();
  // yükleniyor
  if (loading && (!items || items.length === 0)) {
    return (
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <Text style={{ color: theme.sub, fontSize: 12 }}>{t('news.loading')}</Text>
      </View>
    );
  }

  // boş liste
  if (!items || items.length === 0) {
    return (
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <Text style={{ color: theme.sub, fontSize: 12 }}>
          {`${t('news.none')} ${t('news.tryRefresh')}`}
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      horizontal
      data={items}
      keyExtractor={(item, index) => String(item.link || index)}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingVertical: 8,
        alignItems: 'stretch',
      }}
      // Sol taraftaki “Yenile” kutusu
      ListHeaderComponent={
        <Pressable
          onPress={onRefresh}
          style={({ pressed }) => [{ marginRight: 12, opacity: pressed ? 0.7 : 1 }]}
        >
          <View
            style={{
              width: 50,
              height: 140,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: theme.line,
              backgroundColor: theme.card,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 20,
            }}
          >
            {loading ? (
              <ActivityIndicator color={theme.primary} />
            ) : (
              <>
                <Ionicons name="refresh" size={16} color={theme.sub} style={{ marginBottom: 4 }} />
                <Text
                  style={{
                    color: theme.sub,
                    fontSize: 10,
                    fontWeight: '700',
                  }}
                >
                  {t('common.refresh')}
                </Text>
              </>
            )}
          </View>
        </Pressable>
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={() => Linking.openURL(item.link)}
          style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1, marginRight: 14 }]}
        >
          <View
            style={{
              width: 240,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: theme.line,
              backgroundColor: theme.card,
              overflow: 'hidden',
            }}
          >
            {/* Thumbnail */}
            {item.thumbnail ? (
              <Image
                source={{ uri: item.thumbnail }}
                style={{
                  width: '100%',
                  height: 120,
                  borderTopLeftRadius: 14,
                  borderTopRightRadius: 14,
                }}
                resizeMode="cover"
              />
            ) : (
              <View
                style={{
                  width: '100%',
                  height: 120,
                  backgroundColor: theme.line,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 26 }}>📰</Text>
              </View>
            )}

            {/* İçerik */}
            <View style={{ padding: 10 }}>
              <Text
                numberOfLines={3}
                style={{
                  color: theme.text,
                  fontWeight: '700',
                  marginBottom: 4,
                }}
              >
                {item.title}
              </Text>

              <Text numberOfLines={1} style={{ fontSize: 12, color: theme.sub }}>
                {item.host}
              </Text>
            </View>
          </View>
        </Pressable>
      )}
    />
  );
}

/* ============================================================
   TEK NORMALIZER
   ============================================================ */
function normalizeNews(items = []) {
  return items.map((i) => {
    let host = '';
    try {
      host = new URL(i.link).hostname.replace(/^www\./, '');
    } catch {}

    return {
      title: i.title || '',
      link: i.link || '',
      thumbnail: i.thumbnail || i.thumb || i.image || '',
      host,
    };
  });
}

/* ============================================================
   ÇİZGİ ROMAN HABERLERİ
   ============================================================ */
export async function fetchComicNews() {
  try {
    const res = await fetch(
      'https://api.rss2json.com/v1/api.json?rss_url=https://www.cbr.com/feed/'
    );
    const json = await res.json();
    return normalizeNews(
      json.items.map((i) => ({
        title: i.title,
        link: i.link,
        thumbnail: i.thumbnail,
      }))
    );
  } catch {
    return [];
  }
}

/* ============================================================
   MODEL ARABA HABERLERİ
   ============================================================ */
export async function fetchModelCarNews() {
  try {
    const feeds = [
      'https://www.reddit.com/r/HotWheels/.rss',
      'https://www.reddit.com/r/diecast/.rss',
    ];

    let all = [];

    for (const url of feeds) {
      const res = await fetch(
        'https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(url)
      );
      const json = await res.json();

      const mapped =
        json.items?.map((i) => ({
          title: i.title,
          link: i.link,
          thumbnail: i.thumbnail,
        })) || [];

      all = [...all, ...mapped];
    }

    return normalizeNews(all.slice(0, 20));
  } catch {
    return [];
  }
}

/* ============================================================
   FİGÜR HABERLERİ
   ============================================================ */
export async function fetchFigureNews() {
  try {
    const res = await fetch(
      'https://api.rss2json.com/v1/api.json?rss_url=https://news.toyark.com/feed'
    );
    const json = await res.json();

    return normalizeNews(
      json.items.map((i) => ({
        title: i.title,
        link: i.link,
        thumbnail: i.thumbnail,
      }))
    );
  } catch {
    return [];
  }
}
