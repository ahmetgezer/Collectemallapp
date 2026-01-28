// src/components/ImageGallery.js
import { Image, Pressable, Text, View } from 'react-native';

// Basit galeri komponenti: kapak seçme (tap), silme (long press)
// Props:
//  images: string[] (uri listesi)
//  cover: string (seçili kapak uri)
//  onSetCover: fn(uri)
//  onRemove: fn(index)
//  theme: stil nesnesi
import { useTranslation } from 'react-i18next';

export default function ImageGallery({
  images = [],
  cover,
  onSetCover,
  onRemove,
  theme = {},
  emptyText,
}) {
  const { t } = useTranslation();
  const empty = emptyText || t('imageGallery.empty');
  if (!Array.isArray(images) || images.length === 0) {
    return (
      <View
        style={{ padding: 12, borderWidth: 1, borderColor: theme.line || '#ccc', borderRadius: 8 }}
      >
        <Text style={{ color: theme.sub || '#666', fontSize: 12 }}>{empty}</Text>
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {images.map((uri, idx) => (
        <Pressable
          key={uri + idx}
          onPress={() => onSetCover && onSetCover(uri)}
          onLongPress={() => onRemove && onRemove(idx)}
          style={{
            width: 72,
            height: 72,
            margin: 4,
            borderWidth: cover === uri ? 2 : 1,
            borderColor: cover === uri ? theme.primary || '#2563eb' : theme.line || '#ddd',
            borderRadius: 8,
            overflow: 'hidden',
            backgroundColor: theme.card || '#fff',
          }}
        >
          <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          {cover === uri && (
            <View
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: theme.primary || '#2563eb',
                paddingVertical: 2,
              }}
            >
              <Text
                style={{
                  color: theme.primaryText || '#fff',
                  fontSize: 10,
                  textAlign: 'center',
                  fontWeight: '700',
                }}
              >
                {t('imageGallery.cover')}
              </Text>
            </View>
          )}
        </Pressable>
      ))}
    </View>
  );
}
