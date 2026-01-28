import { Image as ExpoImage } from 'expo-image';
import { Text, View } from 'react-native';

// Kapak dışındaki ek görselleri küçük şerit halinde gösterir.
// İlk 3 görsel + kalan sayısı rozeti.
export default function InlineThumbStrip({ images = [], theme, size = 28 }) {
  if (!Array.isArray(images) || images.length <= 1) return null; // Kapak harici yok
  const extra = images.slice(1); // Kapak hariç
  const show = extra.slice(0, 3);
  const remaining = extra.length - show.length;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
      {show.map((uri, idx) => (
        <View
          key={uri + idx}
          style={{
            width: size,
            height: size,
            borderRadius: 6,
            overflow: 'hidden',
            marginRight: 6,
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: theme.bgAlt,
          }}
        >
          <ExpoImage
            source={{ uri }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
            cachePolicy="disk"
            transition={150}
          />
        </View>
      ))}
      {remaining > 0 && (
        <View
          style={{
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 999,
            backgroundColor: theme.card,
            borderWidth: 1,
            borderColor: theme.line,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: '600', color: theme.text }}>+{remaining}</Text>
        </View>
      )}
    </View>
  );
}
