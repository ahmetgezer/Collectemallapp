/* eslint-disable no-unused-vars */
import Feather from '@expo/vector-icons/Feather';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import SmartImage from './SmartImage';

export default function GalleryMultiSelectModal({
  theme,
  visible,
  images,
  selected,
  onToggle,
  onSelectAll,
  onClear,
  onAdd,
  onClose,
}) {
  const { t } = useTranslation();
  const selectedCount = selected?.size ?? 0;
  const totalCount = images?.length ?? 0;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', padding: 20 }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>
            {t('galleryMultiSelect.title', { selected: selectedCount, total: totalCount })}
          </Text>
          <Pressable onPress={onClose} style={{ padding: 8 }}>
            <Feather name="x" size={24} color="#fff" />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {images.map((uri, idx) => {
            const isSelected = selected.has(idx);
            return (
              <Pressable
                key={idx}
                onPress={() => onToggle(idx)}
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 8,
                  overflow: 'hidden',
                  borderWidth: 3,
                  borderColor: isSelected ? '#3b82f6' : 'transparent',
                }}
              >
                <SmartImage
                  uri={uri}
                  recyclingKey={`gallery-multi-${idx}`}
                  cachePolicy="disk"
                  style={{ width: '100%', height: '100%' }}
                />
                {isSelected && (
                  <View
                    style={{
                      position: 'absolute',
                      top: 4,
                      right: 4,
                      width: 24,
                      height: 24,
                      borderRadius: 12,
                      backgroundColor: '#3b82f6',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Feather name="check" size={16} color="#fff" />
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
          <Pressable
            onPress={onSelectAll}
            style={{
              flex: 1,
              padding: 14,
              backgroundColor: theme.card,
              borderRadius: 8,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontWeight: '700' }}>{t('galleryMultiSelect.selectAll')}</Text>
          </Pressable>
          <Pressable
            onPress={onClear}
            style={{
              flex: 1,
              padding: 14,
              backgroundColor: theme.card,
              borderRadius: 8,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontWeight: '700' }}>{t('common.clear')}</Text>
          </Pressable>
          <Pressable
            onPress={onAdd}
            style={{
              flex: 1,
              padding: 14,
              backgroundColor: theme.primary,
              borderRadius: 8,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontWeight: '700', color: theme.primaryText }}>
              {t('galleryMultiSelect.add', { count: selectedCount })}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
