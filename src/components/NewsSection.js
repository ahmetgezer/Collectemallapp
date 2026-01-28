// src/components/NewsSection.js
/* eslint-disable no-unused-vars */
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

export default function NewsSection({ title, news = [], theme, onRefresh }) {
  const { t } = useTranslation();
  const items = Array.isArray(news) ? news : [];

  return (
    <View style={{ paddingVertical: 10 }}>
      {/* ÜST BAR → Yenile + Başlık */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 10,
          paddingHorizontal: 16,
        }}
      >
        {/* Yenile butonu */}
        <Pressable
          onPress={onRefresh}
          style={{
            width: 50,
            height: 50,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: theme.card,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 10,
          }}
        >
          <Text style={{ color: theme.text, fontSize: 14 }}>
            ↻{'\n'}
            {t('common.refresh')}
          </Text>
        </Pressable>

        {/* Başlık */}
        <Text style={{ color: theme.text, fontSize: 17, fontWeight: '800' }}>{title}</Text>
      </View>

      {/* HABER KARTLARI */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingLeft: 16 }}>
        {items.slice(0, 20).map((n, idx) => (
          <Pressable
            key={n.id || idx}
            onPress={() => n.link && Linking.openURL(n.link)}
            style={{
              width: 220,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: theme.line,
              backgroundColor: theme.card,
              padding: 12,
              marginRight: 12,
            }}
          >
            {/* Görsel Alanı */}
            <View
              style={{
                height: 110,
                borderRadius: 12,
                backgroundColor: theme.bg,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 10,
                borderWidth: 1,
                borderColor: theme.line,
              }}
            >
              <Text style={{ color: theme.sub, fontSize: 11 }}>🖼️ {t('common.image')}</Text>
            </View>

            {/* Başlık */}
            <Text
              style={{
                color: theme.text,
                fontWeight: '700',
                fontSize: 13,
                marginBottom: 4,
              }}
              numberOfLines={3}
            >
              {n.title}
            </Text>

            {/* Site Adı */}
            <Text
              style={{
                color: theme.sub,
                fontSize: 12,
              }}
              numberOfLines={1}
            >
              {n.source || n.site || t('news.unknownSource')}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
