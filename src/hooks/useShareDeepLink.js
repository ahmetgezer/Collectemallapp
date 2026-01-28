/**
 * useShareDeepLink.js - Deep link handler hook
 * Paylaşım linklerini dinler ve uygun ekranı açar
 */

import { useEffect } from 'react';
import { Linking } from 'react-native';
import { extractShareIdFromLink, extractPasswordFromLink } from '../utils/shareUtils';

export const useShareDeepLink = (navigation) => {
  useEffect(() => {
    const handleDeepLink = async (url) => {
      if (!url || !navigation) return;

      // Paylaşım link'i mi?
      if (url.includes('celapp://share/') || url.includes('/share/')) {
        const shareId = extractShareIdFromLink(url);
        const password = extractPasswordFromLink(url);

        if (shareId) {
          // Vitrin ekranını aç
          navigation.navigate('SharedShowcase', {
            shareId,
            password: password || null,
          });
        }
      }
    };

    // Uygulama açık iken link açılması
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });

    // Uygulama kapalı iken link aracılığıyla açılması
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink(url);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [navigation]);
};
