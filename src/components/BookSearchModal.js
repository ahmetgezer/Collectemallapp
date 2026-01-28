import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  FlatList,
  Pressable,
  ActivityIndicator,
  Image,
  TextInput,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/useTheme';
import { alertImportant } from '../utils/alertStrategy';
import BarcodeScanner from './BarcodeScanner';
import { lookupISBN, searchBooks } from '../services/isbnLookupService';

const BookSearchModal = ({ visible, onClose, onSelectBook }) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showBarcode, setShowBarcode] = useState(false);

  const handleSearch = async () => {
    if (searchQuery.trim().length < 2) {
      alertImportant(t('bookSearch.error.title'), t('bookSearch.error.minChars'));
      return;
    }

    setIsLoading(true);
    try {
      const results = await searchBooks(searchQuery.trim());
      setSearchResults(results);

      if (results.length === 0) {
        alertImportant(
          t('bookSearch.noResults.title'),
          t('bookSearch.noResults.body', { query: searchQuery })
        );
      }
    } catch (error) {
      alertImportant(t('bookSearch.error.title'), t('bookSearch.error.searchFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleBarcodeScanned = async (isbn) => {
    setShowBarcode(false);
    setIsLoading(true);

    try {
      console.log(`📖 ISBN scanned: ${isbn}`);
      const book = await lookupISBN(isbn);

      if (book) {
        // Single result from ISBN - auto-select
        setSearchResults([book]);
        setSelectedBook(book);
      } else {
        alertImportant(
          t('bookSearch.isbnNotFound.title'),
          t('bookSearch.isbnNotFound.body', { isbn })
        );
      }
    } catch (error) {
      alertImportant(t('bookSearch.error.title'), t('bookSearch.error.isbn'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectBook = () => {
    if (selectedBook && onSelectBook) {
      onSelectBook(selectedBook);
      onClose();
      setSearchQuery('');
      setSearchResults([]);
      setSelectedBook(null);
    }
  };

  if (showBarcode) {
    return (
      <Modal visible={showBarcode} transparent animationType="slide">
        <View style={[styles.container, { backgroundColor: theme.bg }]}>
          <BarcodeScanner onScanned={handleBarcodeScanned} onClose={() => setShowBarcode(false)} />
        </View>
      </Modal>
    );
  }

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
          <Text style={[styles.title, { color: theme.text }]}>{t('bookSearch.title')}</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Search Section */}
        <View
          style={[
            styles.searchSection,
            { backgroundColor: theme.card, borderBottomColor: theme.line },
          ]}
        >
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
            <TextInput
              style={[
                styles.searchInput,
                {
                  backgroundColor: theme.bg,
                  color: theme.text,
                  borderColor: theme.line,
                  flex: 1,
                },
              ]}
              placeholder={t('bookSearch.placeholder')}
              placeholderTextColor={theme.sub}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              editable={!isLoading}
            />
            <Pressable
              onPress={handleSearch}
              style={[styles.searchButton, { backgroundColor: theme.primary }]}
              disabled={isLoading}
            >
              <Text style={{ color: '#FFF', fontWeight: '600' }}>{t('common.search')}</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => setShowBarcode(true)}
            style={[styles.barcodeButton, { borderColor: theme.primary }]}
            disabled={isLoading}
          >
            <Text style={[styles.barcodeButtonText, { color: theme.primary }]}>
              {t('bookSearch.scanIsbn')}
            </Text>
          </Pressable>
        </View>

        {/* Loading */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.primary} />
            <Text style={[styles.loadingText, { color: theme.sub }]}>
              {t('bookSearch.loading')}
            </Text>
          </View>
        )}

        {/* Results */}
        {!isLoading && searchResults.length > 0 && (
          <FlatList
            data={searchResults}
            keyExtractor={(item, idx) => item.isbn || `${item.title}-${idx}`}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => setSelectedBook(item)}
                style={[
                  styles.resultCard,
                  {
                    backgroundColor:
                      selectedBook?.title === item.title ? theme.primary : theme.card,
                    borderColor: theme.line,
                  },
                ]}
              >
                {item.imageUrl && (
                  <Image source={{ uri: item.imageUrl }} style={styles.cover} resizeMode="cover" />
                )}

                <View style={styles.resultContent}>
                  <Text
                    style={[
                      styles.resultTitle,
                      { color: selectedBook?.title === item.title ? '#FFF' : theme.text },
                    ]}
                    numberOfLines={2}
                  >
                    {item.title}
                  </Text>
                  {item.authors.length > 0 && (
                    <Text
                      style={[
                        styles.resultAuthor,
                        {
                          color:
                            selectedBook?.title === item.title
                              ? 'rgba(255,255,255,0.8)'
                              : theme.sub,
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {Array.isArray(item.authors) ? item.authors.join(', ') : item.authors}
                    </Text>
                  )}
                  {item.publisher && (
                    <Text
                      style={[
                        styles.resultPublisher,
                        {
                          color:
                            selectedBook?.title === item.title
                              ? 'rgba(255,255,255,0.7)'
                              : theme.sub,
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {item.publisher}
                    </Text>
                  )}
                </View>

                {selectedBook?.title === item.title && <Text style={styles.checkmark}>✓</Text>}
              </Pressable>
            )}
          />
        )}

        {/* Empty State */}
        {!isLoading && searchResults.length === 0 && searchQuery.length > 0 && (
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: theme.sub }]}>
              {t('bookSearch.empty.title')}
            </Text>
            <Text style={[{ fontSize: 12, color: theme.sub, marginTop: 8, textAlign: 'center' }]}>
              {t('bookSearch.empty.subtitle')}
            </Text>
          </View>
        )}

        {/* Action Button */}
        {selectedBook && !isLoading && (
          <View
            style={[styles.footer, { backgroundColor: theme.card, borderTopColor: theme.line }]}
          >
            <Pressable
              onPress={handleSelectBook}
              style={[styles.selectButton, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.selectButtonText}>{t('bookSearch.select')}</Text>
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
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 8,
  },
  closeText: {
    fontSize: 24,
    fontWeight: '300',
  },
  searchSection: {
    padding: 16,
    borderBottomWidth: 1,
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  barcodeButton: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  barcodeButtonText: {
    fontWeight: '600',
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  listContent: {
    padding: 12,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    gap: 12,
  },
  cover: {
    width: 60,
    height: 90,
    borderRadius: 4,
  },
  resultContent: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  resultAuthor: {
    fontSize: 12,
    marginBottom: 2,
  },
  resultPublisher: {
    fontSize: 11,
  },
  checkmark: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  selectButton: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  selectButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default BookSearchModal;
