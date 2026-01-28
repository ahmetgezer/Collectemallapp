import Feather from '@expo/vector-icons/Feather';
import { Image, Modal, Pressable, Text, View } from 'react-native';

export default function ImageViewer({ images, index, onClose, onPrev, onNext, theme }) {
  if (index == null) return null;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.9)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View style={{ width: '90%', height: '80%' }}>
          <Image
            source={{ uri: images[index] }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="contain"
          />
        </View>
        {index > 0 && (
          <Pressable
            onPress={onPrev}
            style={{ position: 'absolute', left: 20, top: '50%', marginTop: -24, padding: 10 }}
          >
            <Feather name="chevron-left" size={40} color="#fff" />
          </Pressable>
        )}
        {index < images.length - 1 && (
          <Pressable
            onPress={onNext}
            style={{ position: 'absolute', right: 20, top: '50%', marginTop: -24, padding: 10 }}
          >
            <Feather name="chevron-right" size={40} color="#fff" />
          </Pressable>
        )}
        <View
          style={{
            position: 'absolute',
            top: 40,
            width: '100%',
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>
            {index + 1} / {images.length}
          </Text>
          <Pressable onPress={onClose}>
            <Text style={{ fontSize: 28, fontWeight: '700', color: '#fff' }}>✕</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}
