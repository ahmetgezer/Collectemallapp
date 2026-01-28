import { useEffect, useState } from 'react';
// eslint-disable-next-line no-unused-vars
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import {
    useApp,
    useComics,
    useComicsFavorites,
    useFigures,
    useFiguresFavorites,
    useModelCars,
    useModelCarsFavorites,
} from './src/shared/hooks';
import { hydrateAllStores } from './src/store';

/**
 * Store Test Component
 * Store'ların hydration ve temel fonksiyonlarını test eder
 */
export default function StoreTest() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Comics
  const { collection: comics } = useComics();
  const { favorites: comicFavorites } = useComicsFavorites();

  // Figures
  const { figures } = useFigures();
  const { favorites: figureFavorites } = useFiguresFavorites();

  // Model Cars
  const { modelCars } = useModelCars();
  const { favorites: carFavorites } = useModelCarsFavorites();

  // App
  const { collectionType, view, hydrated } = useApp();

  useEffect(() => {
    const loadStores = async () => {
      try {
        console.log('🔄 Store hydration başlıyor...');
        await hydrateAllStores();
        console.log('✅ Store hydration tamamlandı');
        setLoading(false);
      } catch (err) {
        console.error('❌ Store hydration hatası:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    loadStores();
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={styles.text}>Store'lar yükleniyor...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Hata: {error}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scroll}>
      <View style={styles.container}>
        <Text style={styles.title}>🎉 Store Test Başarılı!</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📱 App State</Text>
          <Text style={styles.text}>Collection Type: {collectionType}</Text>
          <Text style={styles.text}>View: {view}</Text>
          <Text style={styles.text}>Hydrated: {hydrated ? '✅' : '❌'}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📚 Comics</Text>
          <Text style={styles.text}>Toplam: {comics.length}</Text>
          <Text style={styles.text}>Favoriler: {comicFavorites.length}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🦸 Figures</Text>
          <Text style={styles.text}>Toplam: {figures.length}</Text>
          <Text style={styles.text}>Favoriler: {figureFavorites.length}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏎️ Model Cars</Text>
          <Text style={styles.text}>Toplam: {modelCars.length}</Text>
          <Text style={styles.text}>Favoriler: {carFavorites.length}</Text>
        </View>

        <Text style={styles.success}>
          ✅ Tüm store'lar başarıyla yüklendi ve çalışıyor!
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  section: {
    width: '100%',
    backgroundColor: 'white',
    padding: 15,
    marginVertical: 10,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#444',
  },
  text: {
    fontSize: 14,
    marginVertical: 2,
    color: '#666',
  },
  success: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'green',
    marginTop: 20,
    textAlign: 'center',
  },
  error: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
  },
});
