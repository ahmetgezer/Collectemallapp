import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import CoverRecognitionModal from '../components/CoverRecognitionModal';
import { analyzeCoverImage, searchComicByCovers } from '../services/coverRecognitionService';
import { useTheme } from '../theme/useTheme';
import { alertImportant } from '../utils/alertStrategy';

const CoverScannerScreen = ({ onComicSelected }) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [permission, requestPermission] = useCameraPermissions();
  const [recognitionVisible, setRecognitionVisible] = useState(false);
  const [recognitionResult, setRecognitionResult] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [capturedPhotoUri, setCapturedPhotoUri] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const cameraRef = useRef(null);

  if (!permission) {
    return (
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.sub }]}>
            {t('coverScanner.permission.loading')}
          </Text>
        </View>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <View style={styles.permissionContainer}>
          <Text style={[styles.permissionTitle, { color: theme.text }]}>
            {t('coverScanner.permission.title')}
          </Text>
          <Text style={[styles.permissionDescription, { color: theme.sub }]}>
            {t('coverScanner.permission.body')}
          </Text>
          <Pressable
            onPress={requestPermission}
            style={[styles.permissionButton, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.permissionButtonText}>{t('coverScanner.permission.action')}</Text>
          </Pressable>
          <Text style={[styles.permissionHint, { color: theme.sub }]}>
            {t('coverScanner.permission.hint')}
          </Text>
        </View>
      </View>
    );
  }

  const handleCapture = async () => {
    try {
      setIsAnalyzing(true);
      // Yeni taramada eski sonuçları temizle
      setRecognitionVisible(false);
      setRecognitionResult(null);
      setSearchResults([]);
      setCapturedPhotoUri(null);
      if (!cameraRef.current) return;

      console.log('📷 [CoverScanner] Capturing photo with base64...');
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        base64: true,
      });
      console.log('✅ [CoverScanner] Photo captured successfully');
      setCapturedPhotoUri(photo.uri);

      console.log('🔍 [CoverScanner] Analyzing cover with Google Vision...');
      const result = await analyzeCoverImage(photo.uri, photo.base64);
      console.log('📊 [CoverScanner] Vision analysis complete:', {
        textLength: result.text?.length || 0,
        labelCount: result.labels?.length || 0,
        objectCount: result.objects?.length || 0,
      });
      setRecognitionResult(result);

      console.log('🔎 [CoverScanner] Searching Comic Vine for matches...');
      const matches = await searchComicByCovers(result);
      console.log(`✨ [CoverScanner] Search complete - found ${matches.length} matches`);

      if (matches.length === 0) {
        // Hiç sonuç yoksa, OCR metni göster ve manuel aramasına izin ver
        // Modal'da kullanıcı yazıyı düzeltip arama yapabilir
        console.log('⚠️ No Comic Vine matches found, showing OCR for manual correction');
        setSearchResults([]);
        setRecognitionVisible(true);
        return;
      }

      setSearchResults(matches);
      setRecognitionVisible(true);
    } catch (error) {
      console.error('❌ [CoverScanner] Capture error:', error);
      alertImportant(
        t('coverScanner.error.title'),
        error.message || t('coverScanner.error.captureFailed'),
        [{ text: t('ok'), onPress: () => setIsAnalyzing(false) }]
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectComic = (comic) => {
    if (onComicSelected) {
      // Callback çağır
      onComicSelected({ ...comic, capturedPhotoUri });

      // Modal kapat ve state reset et
      setRecognitionVisible(false);
      setRecognitionResult(null);
      setSearchResults([]);
      setCapturedPhotoUri(null);
    }
  };

  const handleManualSearch = async (query) => {
    try {
      setIsAnalyzing(true);
      console.log(`🔍 Manual search for: "${query}"`);

      // Import the searchComicVine function
      const { searchComicByCovers } = require('../services/coverRecognitionService');

      // Create a fake recognition result with the manual query
      const fakeResult = {
        text: query,
        labels: [],
        objects: [],
      };

      const matches = await searchComicByCovers(fakeResult);
      console.log(`✨ Manual search found ${matches.length} matches`);

      if (matches.length === 0) {
        alertImportant(
          t('coverScanner.noResults.title'),
          t('coverScanner.noResults.body', { query })
        );
      }

      setSearchResults(matches);
    } catch (error) {
      console.error('❌ Manual search error:', error);
      alertImportant(t('coverScanner.error.title'), t('coverScanner.error.searchFailed'));
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back">
        <View style={styles.overlay}>
          <View style={[styles.guide, { borderColor: theme.primary }]} />
          <Text style={[styles.guideText, { color: '#FFF' }]}>{t('coverScanner.guide')}</Text>
        </View>

        <View style={styles.controlsBottom}>
          <Pressable
            onPress={handleCapture}
            disabled={isAnalyzing}
            style={[
              styles.captureButton,
              { backgroundColor: isAnalyzing ? theme.line : theme.primary },
            ]}
          >
            {isAnalyzing ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.captureIcon}>📷</Text>
            )}
          </Pressable>
          <Text style={styles.captureText}>
            {isAnalyzing
              ? t('coverScanner.capture.analyzing')
              : t('coverScanner.capture.takePhoto')}
          </Text>
        </View>
      </CameraView>

      <CoverRecognitionModal
        visible={recognitionVisible}
        onClose={() => {
          setRecognitionVisible(false);
          setRecognitionResult(null);
          setSearchResults([]);
          setCapturedPhotoUri(null);
        }}
        recognitionResult={recognitionResult}
        searchResults={searchResults}
        isLoading={isAnalyzing}
        onSelectComic={handleSelectComic}
        onManualSearch={handleManualSearch}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  camera: { flex: 1 },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  guide: {
    width: 250,
    height: 350,
    borderWidth: 3,
    borderRadius: 8,
    marginBottom: 32,
  },
  guideText: { fontSize: 14, textAlign: 'center', paddingHorizontal: 32 },
  controlsBottom: { position: 'absolute', bottom: 32, left: 0, right: 0, alignItems: 'center' },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
  },
  captureIcon: { fontSize: 32 },
  captureText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  permissionContainer: { flex: 1, padding: 32, alignItems: 'center', justifyContent: 'center' },
  permissionTitle: { fontSize: 24, fontWeight: '700', marginBottom: 16, textAlign: 'center' },
  permissionDescription: { fontSize: 16, textAlign: 'center', marginBottom: 32, lineHeight: 24 },
  permissionButton: {
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 24,
  },
  permissionButtonText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  permissionHint: { fontSize: 12, textAlign: 'center', fontStyle: 'italic' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, fontSize: 14 },
});

export default CoverScannerScreen;
