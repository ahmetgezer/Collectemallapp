import { useTranslation } from 'react-i18next';
import { Image, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ImageViewer({ images, index, onClose, onPrev, onNext, theme }) {
  const { t } = useTranslation();
  if (index == null || !Array.isArray(images) || images.length === 0) return null;

  const actionColor = theme?.primaryText || '#fff';
  const isFirst = index === 0;
  const isLast = index >= images.length - 1;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <SafeAreaView style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 16 }}>
            <Text style={{ color: actionColor, fontSize: 17, fontWeight: '700', letterSpacing: 0.2 }}>
              {index + 1} / {images.length}
            </Text>
            <Pressable onPress={onClose}>
              <Text style={{ color: actionColor, fontSize: 18, fontWeight: '800', letterSpacing: 0.2 }}>
                {t('common.close')}
              </Text>
            </Pressable>
          </View>

          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Image
              source={{ uri: images[index] }}
              style={{ width: '100%', height: '100%' }}
              resizeMode="contain"
            />
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 16 }}>
            <Pressable onPress={onPrev} disabled={isFirst} style={{ opacity: isFirst ? 0.3 : 1 }}>
              <Text style={{ color: actionColor, fontSize: 18, fontWeight: '800', letterSpacing: 0.2 }}>
                {'<'} {t('common.previous')}
              </Text>
            </Pressable>
            <Pressable onPress={onNext} disabled={isLast} style={{ opacity: isLast ? 0.3 : 1 }}>
              <Text style={{ color: actionColor, fontSize: 18, fontWeight: '800', letterSpacing: 0.2 }}>
                {t('common.next')} {'>'}
              </Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
