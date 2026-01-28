import { Image } from 'expo-image';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

export default function Cover({ uri, title, theme, ratio = 2 / 3, rounded = 12 }) {
  if (!uri) {
    const { t } = useTranslation();
    // placeholder
    return (
      <View
        style={{
          aspectRatio: ratio,
          borderRadius: rounded,
          borderWidth: 1,
          borderColor: theme.line,
          backgroundColor: theme.card,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '600' }}>{t('cover.none')}</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={{
        aspectRatio: ratio,
        borderRadius: rounded,
        borderWidth: 1,
        borderColor: theme.line,
      }}
      contentFit="cover"
      cachePolicy="memory-disk"
      transition={200}
      placeholderContentFit="cover"
      placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
    />
  );
}

/*
function Cover({ uri, title, theme, ratio = 2 / 3, rounded = 8 }) {
  const fallback = !uri;
  return (
    <View
      style={{
        width: "100%",
        aspectRatio: ratio,
       borderRadius: rounded,
        overflow: "hidden",
        backgroundColor: fallback ? undefined : theme.line,
      }}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
        />
      ) : (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: stringToColor(title || "K"),
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "800", fontSize: 22 }}>
            {initials(title || "Kapak")}
          </Text>
        </View>
      )}
    </View>
  );
}
  */
