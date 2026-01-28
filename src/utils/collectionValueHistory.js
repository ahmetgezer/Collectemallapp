// Koleksiyon değer değişim geçmişi kaydı ve okuma
import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = 'collection.valueHistory';

export async function logCollectionValue(value) {
  const now = new Date();
  const entry = {
    date: now.toISOString().slice(0, 10),
    value,
  };
  let history = await AsyncStorage.getItem(HISTORY_KEY);
  history = history ? JSON.parse(history) : [];
  history.push(entry);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export async function getCollectionValueHistory() {
  let history = await AsyncStorage.getItem(HISTORY_KEY);
  return history ? JSON.parse(history) : [];
}
