/**
 * shareUtils.js - Paylaşım ve vitrin için yardımcı fonksiyonlar
 */

import * as Crypto from 'expo-crypto';

/**
 * 🔗 Paylaşım link'i oluştur
 * Format: celapp://share/{shareId}?password={encryptedPassword}
 * Web için: https://celapp.com/share/{shareId}?p={encryptedPassword}
 */
export const generateShareLink = (shareId, password = null) => {
  const base = 'celapp://share';
  let link = `${base}/${shareId}`;

  if (password) {
    // URL-safe şifre encoding
    const encodedPassword = encodeURIComponent(password);
    link += `?password=${encodedPassword}`;
  }

  return link;
};

/**
 * 🔐 Şifre hash'le (basit, local güvenlik için)
 * NOT: Sunucu-tarafı kimlik doğrulama yapılmalı
 */
export const hashPassword = async (password) => {
  if (!password) return null;

  // Basit hash: SHA256
  const hashed = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, password);

  return hashed.substring(0, 16); // İlk 16 karakter
};

/**
 * 📊 Payload sıkıştır (büyük JSON'u küçültmek için)
 * Base64 encoding ile taşınabilir hale getir
 */
export const compressPayload = (payload) => {
  try {
    const jsonStr = JSON.stringify(payload);
    // Basit Base64 encoding
    const compressed = Buffer.from(jsonStr).toString('base64');
    return compressed;
  } catch (error) {
    console.error('Payload compression hatası:', error);
    return null;
  }
};

/**
 * 📊 Payload aç (sıkıştırılmış payload'ı deşifre et)
 */
export const decompressPayload = (compressed) => {
  try {
    const jsonStr = Buffer.from(compressed, 'base64').toString('utf-8');
    const payload = JSON.parse(jsonStr);
    return payload;
  } catch (error) {
    console.error('Payload decompression hatası:', error);
    return null;
  }
};

/**
 * 🔗 QR kod için payload oluştur
 * Cihaza özgü bilgiler + shareId
 */
export const generateQRPayload = (shareId, password = null) => {
  const link = generateShareLink(shareId, password);
  return {
    url: link,
    type: 'showcase', // QR tip
    shareId,
  };
};

/**
 * 📝 Paylaşım link'ini gözükün formata dönüştür
 * Örn: "celapp://share/abc123def456" → "abc123def456"
 */
export const extractShareIdFromLink = (link) => {
  try {
    if (link.includes('://share/')) {
      return link.split('://share/')[1].split('?')[0];
    }
    // Web link: https://celapp.com/share/{shareId}
    if (link.includes('/share/')) {
      return link.split('/share/')[1].split('?')[0];
    }
    return null;
  } catch (error) {
    console.error('Share ID extraction hatası:', error);
    return null;
  }
};

/**
 * 📝 URL'den password çıkar
 */
export const extractPasswordFromLink = (link) => {
  try {
    const url = new URL(link);
    return url.searchParams.get('password') || null;
  } catch (error) {
    // String parse
    const match = link.match(/password=([^&]+)/);
    if (match) {
      return decodeURIComponent(match[1]);
    }
    return null;
  }
};

/**
 * ✅ Paylaşım kullanılabilir mi? (süresi doldu mu?)
 */
export const isShareValid = (share) => {
  if (!share) return false;

  const expiresAt = new Date(share.expiresAt);
  const now = new Date();

  return expiresAt > now;
};

/**
 * 🎨 Vitrin başlığı oluştur
 */
export const generateShowcaseTitle = (itemType, itemCount) => {
  const typeLabel =
    {
      comic: 'Çizgi Roman',
      figure: 'Figür',
      modelcar: 'Model Araba',
    }[itemType] || 'Koleksiyon';

  return `${itemCount} ${typeLabel} Vitrini`;
};
