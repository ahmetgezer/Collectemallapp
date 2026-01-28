// utils/pickImage.js
import * as ImagePicker from 'expo-image-picker';
import { alertImportant } from './alertStrategy';
import i18n from '../i18n';
import { resizeImage } from './image';

/**
 * Kapak seçmek için resim alma helper
 * @param {"camera"|"gallery"} source - nereden alınacak (kamera/galeri)
 * @returns {Promise<string|null>} seçilen fotoğrafın URI'si
 */
export async function pickImage(source = 'gallery') {
  try {
    let result;

    if (source === 'camera') {
      // Kamera izni al
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        alertImportant(
          i18n.t('images.permissionRequired.title'),
          i18n.t('images.permission.cameraRequired')
        );
        return null;
      }

      result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [2, 3], // dikey kapak oranı
        quality: 0.8,
      });
    } else {
      // Galeri izni al
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        alertImportant(
          i18n.t('images.permissionRequired.title'),
          i18n.t('images.permission.galleryRequired')
        );
        return null;
      }

      result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [2, 3],
        quality: 0.8,
      });
    }

    if (!result.canceled) {
      const uri = result.assets[0]?.uri || null;
      if (!uri) return null;
      try {
        return await resizeImage(uri);
      } catch {
        return uri;
      }
    }
    return null;
  } catch (e) {
    console.error('pickImage error:', e);
    return null;
  }
}
