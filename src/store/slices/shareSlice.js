import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Share Store - Koleksiyon ve öğe paylaşımını yönetir
 *
 * Struktur:
 * - shares: { shareId: { id, items[], createdAt, expiresAt, password, public, title } }
 * - favorites: []
 */

// 🔧 Basit ID generator (nanoid yerine)
const generateId = () => {
  return Math.random().toString(36).substring(2, 12) + Date.now().toString(36);
};

export const useShareStore = create((set, get) => ({
  shares: {}, // { shareId: { id, items[], createdAt, expiresAt, password, public, title, itemType } }

  // 📌 Yeni paylaşım oluştur
  createShare: (itemType, items, options = {}) => {
    const { title = 'My collection', password, isPublic = false, expiresInDays = 30 } = options;

    const shareId = generateId();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + expiresInDays * 24 * 60 * 60 * 1000);

    const newShare = {
      id: shareId,
      itemType, // 'comic' | 'figure' | 'modelcar'
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        image: item.image,
        brand: item.brand,
        year: item.year,
      })),
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      password: password || null,
      public: isPublic,
      title,
    };

    set((state) => ({
      shares: {
        ...state.shares,
        [shareId]: newShare,
      },
    }));

    // AsyncStorage'a kaydet
    get().persistShares();

    return shareId;
  },

  // 📌 Paylaşımı sil
  deleteShare: (shareId) => {
    set((state) => {
      const newShares = { ...state.shares };
      delete newShares[shareId];
      return { shares: newShares };
    });
    get().persistShares();
  },

  // 📌 Paylaşım güncelle
  updateShare: (shareId, updates) => {
    set((state) => ({
      shares: {
        ...state.shares,
        [shareId]: {
          ...state.shares[shareId],
          ...updates,
        },
      },
    }));
    get().persistShares();
  },

  // 📌 Paylaşıma erişim (şifre doğrulaması)
  getShare: (shareId, password = null) => {
    const share = get().shares[shareId];
    if (!share) return null;

    // Süresi doldu mu?
    if (new Date(share.expiresAt) < new Date()) {
      return null; // Süresi dolmuş
    }

    // Şifre gerekli mi?
    if (share.password && share.password !== password) {
      return null; // Yanlış şifre
    }

    return share;
  },

  // 📌 Tüm paylaşımları listele (sadece kendi paylaşımlarım)
  getAllShares: () => {
    return Object.values(get().shares);
  },

  // 📌 Depolama
  persistShares: async () => {
    try {
      const shares = get().shares;
      await AsyncStorage.setItem('shares', JSON.stringify(shares));
    } catch (error) {
      console.error('Share persist hatası:', error);
    }
  },

  hydrate: async () => {
    try {
      const storedShares = await AsyncStorage.getItem('shares');
      if (storedShares) {
        set({ shares: JSON.parse(storedShares) });
      }
    } catch (error) {
      console.error('Share hydrate hatası:', error);
    }
  },
}));
