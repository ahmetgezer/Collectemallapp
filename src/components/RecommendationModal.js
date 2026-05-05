/* eslint-disable no-unused-vars */
import React from 'react';
import Feather from '@expo/vector-icons/Feather';
import {
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

export default function RecommendationModal({
  visible,
  suggestions,
  onClose,
  title,
  sponsored,
  recommendationType,
}) {
  const { t } = useTranslation();
  const [enrichedSuggestions, setEnrichedSuggestions] = React.useState(suggestions || []);
  const hasSuggestions = Array.isArray(suggestions) && suggestions.length > 0;
  const resolvedType =
    recommendationType || suggestions?.[0]?.type || (String(title || '').toLowerCase().includes('fig') ? 'figures' : 'comics');

  React.useEffect(() => {
    let active = true;
    const baseList = Array.isArray(suggestions) ? suggestions : [];
    if (!baseList.length) {
      setEnrichedSuggestions([]);
      return () => {};
    }
    // For figures/statues, external book cover lookup causes wrong image/title matches.
    // Keep only provided/local images.
    if (resolvedType === 'figures') {
      setEnrichedSuggestions(baseList);
      return () => {};
    }
    const fetchGoogleCover = async (titleText) => {
      try {
        if (!titleText) return null;
        const res = await fetch(
          `https://www.googleapis.com/books/v1/volumes?q=intitle:${encodeURIComponent(
            titleText
          )}&maxResults=1`
        );
        if (!res.ok) return null;
        const json = await res.json();
        return json?.items?.[0]?.volumeInfo?.imageLinks?.thumbnail || null;
      } catch {
        return null;
      }
    };
    const fetchOpenLibraryCover = async (titleText) => {
      try {
        if (!titleText) return null;
        const res = await fetch(
          `https://openlibrary.org/search.json?title=${encodeURIComponent(titleText)}&limit=1`
        );
        if (!res.ok) return null;
        const json = await res.json();
        const coverId = json?.docs?.[0]?.cover_i;
        return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : null;
      } catch {
        return null;
      }
    };
    (async () => {
      const enriched = await Promise.all(
        baseList.map(async (item) => {
          const image = item?.image || item?.cover || item?.thumbnail || item?.thumb;
          if (image) return item;
          const rawTitle = item?.title || item?.name || '';
          if (!rawTitle) return item;
          const googleCover = await fetchGoogleCover(rawTitle);
          if (googleCover) return { ...item, image: googleCover };
          const olCover = await fetchOpenLibraryCover(rawTitle);
          return olCover ? { ...item, image: olCover } : item;
        })
      );
      if (!active) return;
      setEnrichedSuggestions(enriched);
    })();
    return () => {
      active = false;
    };
  }, [resolvedType, suggestions]);

  if (!hasSuggestions) return null;

  const isFigure = resolvedType === 'figures' || suggestions[0]?.type === 'figure';
  const headerTitle =
    title ||
    (isFigure ? t('recommendationModal.title.figure') : t('recommendationModal.title.reading'));
  const suggestionList = Array.isArray(enrichedSuggestions) ? enrichedSuggestions.slice(0, 2) : [];
  const sponsoredImage = sponsored?.image;
  const sponsoredSource =
    typeof sponsoredImage === 'string' ? { uri: sponsoredImage } : sponsoredImage || null;
  const sponsoredTitle = sponsored?.title || (sponsored?.titleKey ? t(sponsored.titleKey) : '');
  const sponsoredSubtitle =
    sponsored?.subtitle || (sponsored?.subtitleKey ? t(sponsored.subtitleKey) : '');
  const sponsoredLink = sponsored?.link || (sponsored?.linkKey ? t(sponsored.linkKey) : '');
  const sponsoredCta =
    sponsored?.ctaText ||
    (sponsored?.ctaTextKey ? t(sponsored.ctaTextKey) : t('recommendationModal.sponsoredCta'));
  const sponsoredLabel =
    sponsored?.label ||
    (sponsored?.labelKey ? t(sponsored.labelKey) : t('recommendationModal.sponsoredLabel'));

  const getSuggestionCover = (item) => {
    const image = item?.image || item?.cover || item?.thumbnail || item?.thumb || '';
    if (!image) return null;
    if (typeof image !== 'string') return image;
    if (!/^https?:\/\//i.test(image) && !/^file:\/\//i.test(image) && !/^content:\/\//i.test(image)) {
      return null;
    }
    return { uri: image };
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <Feather name="book-open" size={18} color="#2563eb" style={styles.headerIcon} />
              <Text style={styles.title}>{headerTitle}</Text>
            </View>
          </View>

          <ScrollView style={styles.content}>
            <Text style={styles.subtitle}>{t('recommendationModal.subtitle')}</Text>

            {suggestionList.map((s, i) => (
              <View key={i} style={styles.suggestionCard}>
                {getSuggestionCover(s) && (
                  <Image
                    source={getSuggestionCover(s)}
                    style={styles.suggestionCover}
                    resizeMode="cover"
                  />
                )}
                <View style={styles.suggestionContent}>
                  <Text style={styles.suggestionTitle}>{s.title}</Text>
                  {!!s.author && (
                    <Text style={styles.suggestionAuthor}>
                      {t('recommendationModal.by')}: {s.author}
                    </Text>
                  )}
                  {!!s.reason && (
                    <Text style={styles.suggestionReason}>
                      {t('recommendationModal.reason')}: {s.reason}
                    </Text>
                  )}
                </View>
              </View>
            ))}

            {!!sponsored && (
              <View style={styles.sponsoredCard}>
                <Text style={styles.sponsoredLabel}>{sponsoredLabel}</Text>
                <View style={styles.sponsoredBody}>
                  <View style={styles.sponsoredImageWrap}>
                    {sponsoredSource && (
                      <Image
                        source={sponsoredSource}
                        style={styles.sponsoredImage}
                        resizeMode="cover"
                      />
                    )}
                  </View>
                  <View style={styles.sponsoredContent}>
                    {!!sponsoredTitle && (
                      <Text style={styles.sponsoredTitle}>{sponsoredTitle}</Text>
                    )}
                    {!!sponsoredSubtitle && (
                      <Text style={styles.sponsoredSubtitle}>{sponsoredSubtitle}</Text>
                    )}
                    {!!sponsoredLink && (
                      <Pressable onPress={() => Linking.openURL(sponsoredLink)}>
                        <Text style={styles.sponsoredLink}>{sponsoredCta}</Text>
                      </Pressable>
                    )}
                  </View>
                </View>
              </View>
            )}
          </ScrollView>

          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.closeButton, styles.fullButton]}
              onPress={onClose}
            >
              <Text style={styles.closeButtonText}>{t('common.close')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    marginRight: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    padding: 20,
    maxHeight: 400,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    marginBottom: 16,
    lineHeight: 22,
  },
  suggestionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  suggestionContent: {
    flex: 1,
  },
  suggestionCover: {
    width: 54,
    height: 54,
    borderRadius: 10,
    backgroundColor: '#e6e6e6',
  },
  suggestionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  suggestionAuthor: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  suggestionReason: {
    fontSize: 13,
    color: '#888',
    fontStyle: 'italic',
  },
  sponsoredCard: {
    marginTop: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 40,
  },
  sponsoredLabel: {
    color: '#1e3a8a',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  sponsoredBody: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  sponsoredImageWrap: {
    width: 72,
    height: 72,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#e8ecf7',
  },
  sponsoredImage: {
    width: '100%',
    height: '100%',
  },
  sponsoredContent: {
    flex: 1,
  },
  sponsoredTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111',
  },
  sponsoredSubtitle: {
    fontSize: 13,
    color: '#556',
    marginTop: 4,
  },
  sponsoredLink: {
    marginTop: 8,
    color: '#2563eb',
    fontWeight: '700',
  },
  buttons: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeButton: {
    backgroundColor: '#f5f5f5',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  searchButton: {
    backgroundColor: '#2196F3',
  },
  searchButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  fullButton: {
    flex: 1,
  },
});
