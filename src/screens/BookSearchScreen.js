import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Text, ScrollView } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { useTranslation } from 'react-i18next';
import BookSearchModal from '../components/BookSearchModal';

const BookSearchScreen = ({ onComicSelected }) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [bookSearchVisible, setBookSearchVisible] = useState(false);

  const handleSelectBook = (book) => {
    if (onComicSelected) {
      onComicSelected({
        title: book.title,
        subtitle: book.subtitle || '',
        authors: Array.isArray(book.authors) ? book.authors.join(', ') : book.authors,
        publisher: book.publisher,
        coverUrl: book.imageUrl,
        image: book.imageUrl,
        isbn: book.isbn,
        isbn10: book.isbn10,
        isbn13: book.isbn13,
        publishedDate: book.publishedDate,
        pageCount: book.pageCount,
        categories: book.categories,
      });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>{t('bookSearch.header.title')}</Text>
          <Text style={[styles.subtitle, { color: theme.sub }]}>
            {t('bookSearch.header.subtitle')}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonGroup}>
          <Pressable
            onPress={() => setBookSearchVisible(true)}
            style={[styles.actionButton, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.actionButtonText}>{t('bookSearch.action.search')}</Text>
            <Text style={styles.actionButtonSubtext}>{t('bookSearch.action.subtext')}</Text>
          </Pressable>
        </View>

        {/* Info Section */}
        <View style={[styles.infoCard, { backgroundColor: theme.card, borderColor: theme.line }]}>
          <Text style={[styles.infoTitle, { color: theme.text }]}>
            {t('bookSearch.tips.title')}
          </Text>
          <Text style={[styles.infoText, { color: theme.sub }]}>{t('bookSearch.tips.tip1')}</Text>
          <Text style={[styles.infoText, { color: theme.sub }]}>{t('bookSearch.tips.tip2')}</Text>
          <Text style={[styles.infoText, { color: theme.sub }]}>{t('bookSearch.tips.tip3')}</Text>
        </View>

        {/* Features Section */}
        <View
          style={[styles.featureCard, { backgroundColor: theme.card, borderColor: theme.line }]}
        >
          <Text style={[styles.featureTitle, { color: theme.text }]}>
            {t('bookSearch.features.title')}
          </Text>

          <View style={styles.featureItem}>
            <Text style={[styles.featureIcon, { color: theme.primary }]}>📱</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.featureItemTitle, { color: theme.text }]}>
                {t('bookSearch.features.isbn.title')}
              </Text>
              <Text style={[styles.featureItemDesc, { color: theme.sub }]}>
                {t('bookSearch.features.isbn.desc')}
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <Text style={[styles.featureIcon, { color: theme.primary }]}>🔍</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.featureItemTitle, { color: theme.text }]}>
                {t('bookSearch.features.search.title')}
              </Text>
              <Text style={[styles.featureItemDesc, { color: theme.sub }]}>
                {t('bookSearch.features.search.desc')}
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <Text style={[styles.featureIcon, { color: theme.primary }]}>📖</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.featureItemTitle, { color: theme.text }]}>
                {t('bookSearch.features.cover.title')}
              </Text>
              <Text style={[styles.featureItemDesc, { color: theme.sub }]}>
                {t('bookSearch.features.cover.desc')}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Book Search Modal */}
      <BookSearchModal
        visible={bookSearchVisible}
        onClose={() => setBookSearchVisible(false)}
        onSelectBook={handleSelectBook}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
    marginTop: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
  },
  buttonGroup: {
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  actionButtonSubtext: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  infoCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 4,
  },
  featureCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  featureIcon: {
    fontSize: 24,
    width: 32,
    textAlign: 'center',
  },
  featureItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  featureItemDesc: {
    fontSize: 13,
    lineHeight: 16,
  },
});

export default BookSearchScreen;
