import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/useTheme';
import { alertImportant } from '../utils/alertStrategy';

const CoverRecognitionModal = ({
  visible,
  onClose,
  recognitionResult,
  searchResults,
  isLoading,
  onSelectComic,
  onManualSearch,
}) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [selectedComic, setSelectedComic] = useState(null);
  const [manualQuery, setManualQuery] = useState('');

  // OCR yazısını otomatik arama kutusuna doldur
  React.useEffect(() => {
    if (recognitionResult && recognitionResult.text && !manualQuery) {
      // OCR text'inden ilk 100 karakteri al (başlık genellikle başta)
      const ocrText = recognitionResult.text.split('\n')[0] || recognitionResult.text;
      setManualQuery(ocrText.substring(0, 100));
    }
  }, [recognitionResult]);

  const handleSelectComic = () => {
    if (selectedComic && onSelectComic) {
      onSelectComic(selectedComic);
      onClose();
    }
  };

  // Eğer tek sonuç varsa otomatik seç
  React.useEffect(() => {
    // TEK SONUÇ VARSA BİLE OTOMATIK SEÇME - kullanıcı manuel seçsin
    // if (searchResults && searchResults.length === 1 && !selectedComic && !isLoading) {
    //   setSelectedComic(searchResults[0]);
    // }
  }, [searchResults, isLoading, selectedComic]);

  const handleManualSearch = () => {
    if (manualQuery.trim().length < 2) {
      alertImportant(t('coverRecognition.error.title'), t('coverRecognition.error.minChars'));
      return;
    }
    if (onManualSearch) {
      onManualSearch(manualQuery.trim());
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        {/* Header */}
        <View
          style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.line }]}
        >
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Text style={[styles.closeText, { color: theme.text }]}>X</Text>
          </Pressable>
          <Text style={[styles.title, { color: theme.text }]}>{t('coverRecognition.title')}</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Loading */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.primary} />
            <Text style={[styles.loadingText, { color: theme.sub }]}>
              {t('coverRecognition.loading')}
            </Text>
          </View>
        )}

        {/* OCR Text Preview */}
        {recognitionResult && !isLoading && (
          <View
            style={[
              styles.previewSection,
              { backgroundColor: theme.card, borderBottomColor: theme.line },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              {t('coverRecognition.ocr.title')}
            </Text>
            <Text style={[styles.ocrText, { color: theme.sub }]} numberOfLines={3}>
              {recognitionResult.text || t('coverRecognition.ocr.empty')}
            </Text>

            {/* Manual Search Input - OCR yazısı otomatik doldurulmuş */}
            <View style={{ marginTop: 12 }}>
              <Text style={[styles.manualSearchLabel, { color: theme.text }]}>
                {t('coverRecognition.ocr.editLabel')}
              </Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                <TextInput
                  style={[
                    styles.manualSearchInput,
                    {
                      backgroundColor: theme.bg,
                      color: theme.text,
                      borderColor: theme.line,
                      flex: 1,
                    },
                  ]}
                  placeholder={t('coverRecognition.ocr.placeholder')}
                  placeholderTextColor={theme.sub}
                  value={manualQuery}
                  onChangeText={setManualQuery}
                  onSubmitEditing={handleManualSearch}
                />
                <Pressable
                  onPress={handleManualSearch}
                  style={[styles.searchButton, { backgroundColor: theme.primary }]}
                  disabled={isLoading}
                >
                  <Text style={{ color: '#FFF', fontWeight: '600' }}>{t('common.search')}</Text>
                </Pressable>
              </View>
              <Text style={[{ fontSize: 11, color: theme.sub, marginTop: 4 }]}>
                {t('coverRecognition.ocr.hint')}
              </Text>
            </View>
          </View>
        )}

        {/* Results List */}
        {searchResults && searchResults.length > 0 && !isLoading ? (
          <FlatList
            data={searchResults}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => setSelectedComic(item)}
                style={[
                  styles.resultCard,
                  {
                    backgroundColor: selectedComic?.id === item.id ? theme.primary : theme.card,
                    borderColor: theme.line,
                  },
                ]}
              >
                {item.coverUrl && (
                  <Image source={{ uri: item.coverUrl }} style={styles.cover} resizeMode="cover" />
                )}

                <View style={styles.resultContent}>
                  <Text
                    style={[
                      styles.resultTitle,
                      { color: selectedComic?.id === item.id ? '#FFF' : theme.text },
                    ]}
                    numberOfLines={2}
                  >
                    {item.name}
                  </Text>
                  {item.authors && item.authors.length > 0 && (
                    <Text
                      style={[
                        styles.resultAuthors,
                        {
                          color:
                            selectedComic?.id === item.id ? 'rgba(255,255,255,0.9)' : theme.sub,
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {t('coverRecognition.authorsPrefix')}{' '}
                      {Array.isArray(item.authors) ? item.authors.join(', ') : item.authors}
                    </Text>
                  )}
                  <Text
                    style={[
                      styles.resultSeries,
                      {
                        color: selectedComic?.id === item.id ? 'rgba(255,255,255,0.8)' : theme.sub,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Text
                    style={[
                      styles.resultPublisher,
                      {
                        color: selectedComic?.id === item.id ? 'rgba(255,255,255,0.7)' : theme.sub,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {item.publisher}
                  </Text>
                </View>

                {selectedComic?.id === item.id && <Text style={styles.checkmark}>✓</Text>}
              </Pressable>
            )}
          />
        ) : (
          !isLoading && (
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, { color: theme.sub }]}>
                {t('coverRecognition.empty.title')}
              </Text>
              <Text
                style={[{ fontSize: 13, color: theme.sub, marginTop: 12, textAlign: 'center' }]}
              >
                {t('coverRecognition.empty.subtitle')}
              </Text>
            </View>
          )
        )}

        {/* Action Button */}
        {selectedComic && !isLoading && (
          <View
            style={[styles.footer, { backgroundColor: theme.card, borderTopColor: theme.line }]}
          >
            <Pressable
              onPress={handleSelectComic}
              style={[styles.selectButton, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.selectButtonText}>{t('coverRecognition.select')}</Text>
            </Pressable>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    marginTop: 30,
  },
  closeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 24,
    fontWeight: '600',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  previewSection: {
    padding: 16,
    borderBottomWidth: 1,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  ocrText: {
    fontSize: 13,
    lineHeight: 18,
  },
  manualSearchLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  manualSearchInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
  },
  searchButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  resultContainer: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  singleResultView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  singleResultContent: {
    alignItems: 'center',
  },
  largeCover: {
    width: 150,
    height: 220,
    borderRadius: 8,
    marginBottom: 20,
  },
  singleResultTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  singleResultSeries: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 4,
  },
  singleResultPublisher: {
    fontSize: 12,
    textAlign: 'center',
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  resultCard: {
    flexDirection: 'row',
    padding: 12,
    marginVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  cover: {
    width: 70,
    height: 100,
    borderRadius: 4,
    marginRight: 12,
  },
  resultContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  resultAuthors: {
    fontSize: 11,
    marginBottom: 3,
    fontStyle: 'italic',
  },
  resultSeries: {
    fontSize: 12,
    marginBottom: 2,
  },
  resultPublisher: {
    fontSize: 11,
  },
  checkmark: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  selectButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
    alignItems: 'center',
  },
  selectButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default CoverRecognitionModal;
