import { Image, Linking, Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

export default function MusicRecommendations({ musicData, theme }) {
  const { t } = useTranslation();
  // 🎵 Henüz öneri yoksa
  if (!musicData?.songs?.length && !musicData?.tracks?.length) {
    return (
      <View
        style={{
          backgroundColor: theme.card,
          borderRadius: 12,
          padding: 12,
          marginVertical: 10,
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: 'bold',
            color: theme.text,
            marginBottom: 6,
          }}
        >
          {t('smartMusic.title')}
        </Text>
        <Text style={{ color: theme.subtext }}>{t('smartMusic.noResults')}</Text>
      </View>
    );
  }

  // 🔊 Şarkı listesini al
  const list = musicData.tracks?.length ? musicData.tracks : musicData.songs;

  return (
    <View
      style={{
        backgroundColor: theme.card,
        borderRadius: 12,
        padding: 12,
        marginVertical: 10,
      }}
    >
      <Text
        style={{
          fontSize: 16,
          fontWeight: 'bold',
          color: theme.text,
          marginBottom: 10,
        }}
      >
        🎧 Müzik Önerileri
      </Text>

      {list.map((item, i) => (
        <Pressable
          key={i}
          onPress={() => item.url && Linking.openURL(item.url)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 12,
            padding: 6,
            borderRadius: 8,
          }}
        >
          {/* Albüm kapağı */}
          {item.image ? (
            <Image
              source={{ uri: item.image }}
              style={{
                width: 50,
                height: 50,
                borderRadius: 8,
                marginRight: 10,
              }}
            />
          ) : (
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 8,
                backgroundColor: theme.bgAlt,
                marginRight: 10,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 22 }}>🎵</Text>
            </View>
          )}

          {/* Şarkı bilgileri */}
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 15,
                fontWeight: 'bold',
                color: theme.text,
              }}
              numberOfLines={1}
            >
              {item.song || t('smartMusic.unknownSong')}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: theme.subtext,
              }}
              numberOfLines={1}
            >
              {item.artist || t('smartMusic.unknownArtist')}
            </Text>
          </View>

          {/* Spotify ikonu */}
          {item.url && (
            <Text
              style={{
                fontSize: 20,
                marginLeft: 6,
              }}
            >
              🎧
            </Text>
          )}
        </Pressable>
      ))}
    </View>
  );
}
