import Feather from '@expo/vector-icons/Feather';
import { useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import SmartImage from './SmartImage';

// eslint doesn't count JSX tags as var usage without react plugin
// eslint-disable-next-line no-unused-vars
const __ensureUsedDraggableGalleryStrip = [Feather, Pressable, ScrollView, Text, View, SmartImage];

// Basit sürükle-bırak galerisi (küçük koleksiyonlar için)
export default function DraggableGalleryStrip({
  images,
  cover,
  onReorder, // (from,to)
  onSetCover, // (uri)
  onRemove, // (index)
  onOpenViewer, // (index)
  theme,
}) {
  const { t } = useTranslation();
  const [draggingIndex, setDraggingIndex] = useState(null);
  const dragData = useRef({ startX: 0, currentIndex: null });
  const thumbW = 80;
  const gap = 8;

  const createResponder = (index) => {
    const translateX = new Animated.Value(0);
    const dragThreshold = 8;

    return {
      responder: PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_evt, gestureState) =>
          Math.abs(gestureState.dx) > dragThreshold,
        onPanResponderGrant: (evt, gestureState) => {
          setDraggingIndex(index);
          dragData.current = { startX: gestureState.x0, currentIndex: index };
          translateX.setValue(0);
        },
        onPanResponderMove: (evt, gestureState) => {
          const dx = gestureState.dx;
          translateX.setValue(dx);
        },
        onPanResponderRelease: (evt, gestureState) => {
          const dx = gestureState.dx;
          const moved = Math.round(dx / (thumbW + gap));
          let newIndex = index + moved;

          // Sınırları kontrol et
          if (newIndex < 0) newIndex = 0;
          if (newIndex >= images.length) newIndex = images.length - 1;

          // Farklı pozisyona taşındıysa reorder çağır
          if (newIndex !== index) {
            onReorder(index, newIndex);
          }

          setDraggingIndex(null);
          translateX.setValue(0);
        },
        onPanResponderTerminate: () => {
          setDraggingIndex(null);
          translateX.setValue(0);
        },
      }),
      translateX,
    };
  };

  return (
    <View
      style={{
        marginBottom: 20,
        padding: 12,
        backgroundColor: theme.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.line,
      }}
    >
      <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
        {t('gallery.reorderTitle')}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEnabled={draggingIndex === null}
      >
        {images.map((uri, idx) => {
          const isCover = cover === uri && idx === 0;
          const { responder, translateX } = createResponder(idx);
          const isDragging = draggingIndex === idx;

          return (
            <View key={uri + idx} style={{ marginRight: gap, alignItems: 'center' }}>
              <Animated.View
                {...responder.panHandlers}
                style={{
                  transform: [{ translateX: isDragging ? translateX : 0 }],
                  borderWidth: isCover ? 3 : 1,
                  borderColor: isCover ? theme.primary : theme.line,
                  borderRadius: 8,
                  overflow: 'hidden',
                  width: thumbW,
                  height: 100,
                  opacity: isDragging ? 0.7 : 1,
                  elevation: isDragging ? 5 : 0,
                  zIndex: isDragging ? 1000 : 1,
                }}
              >
                <Pressable
                  onLongPress={() => onOpenViewer(idx)}
                  onPress={() => {
                    if (idx !== 0) onReorder(idx, 0);
                    onSetCover(uri);
                  }}
                  style={{ flex: 1 }}
                  disabled={isDragging}
                >
                  <SmartImage
                    uri={uri}
                    recyclingKey={`gallery-thumb-${idx}`}
                    cachePolicy="disk"
                    style={{ width: '100%', height: '100%' }}
                  />
                </Pressable>

                {isCover && (
                  <View
                    style={{
                      position: 'absolute',
                      bottom: 4,
                      left: 4,
                      backgroundColor: theme.primary,
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      borderRadius: 4,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: '700',
                        color: theme.primaryText || '#fff',
                      }}
                    >
                      {t('gallery.cover')}
                    </Text>
                  </View>
                )}

                <Pressable
                  onPress={() => onRemove(idx)}
                  style={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    backgroundColor: '#ef4444',
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Feather name="trash-2" size={14} color="#fff" />
                </Pressable>
              </Animated.View>
            </View>
          );
        })}
      </ScrollView>
      <Text style={{ marginTop: 8, fontSize: 11, color: theme.sub }}>
        {t('gallery.reorderHint')}
      </Text>
    </View>
  );
}
