/* eslint-disable no-unused-vars */
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from 'react-i18next';
import CustomButton from './CustomButton';

export default function PickImageWebButton({ title, onPicked, theme, capture = false }) {
  const { t } = useTranslation();
  const effectiveTitle = title ?? t('images.pickCover');

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaType.Images,
        allowsEditing: true,
        quality: 0.7,
      });

      if (!result.canceled && result.assets?.length > 0) {
        const uri = result.assets[0].uri;
        onPicked?.(uri);
      }
    } catch (e) {
      console.error('Image pick error', e);
    }
  };

  return <CustomButton title={effectiveTitle} onPress={pickImage} theme={theme} />;
}
