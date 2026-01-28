import AsyncStorage from '@react-native-async-storage/async-storage';

// String veri kaydet
export const saveItem = async (key, value) => {
  try {
    await AsyncStorage.setItem(key, value);
  } catch (e) {
    console.error('saveItem error', e);
  }
};

// String veri yükle
export const loadItem = async (key) => {
  try {
    return await AsyncStorage.getItem(key);
  } catch (e) {
    console.error('loadItem error', e);
    return null;
  }
};

// Boolean kaydet
export const saveBool = async (key, value) => {
  await saveItem(key, value ? 'true' : 'false');
};

// Boolean yükle
export const loadBool = async (key) => {
  const val = await loadItem(key);
  return val === 'true';
};

// Sil
export const removeItem = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
  } catch (e) {
    console.error('removeItem error', e);
  }
};
