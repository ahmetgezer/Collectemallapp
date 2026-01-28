// src/utils/helpers.js

// Dizi değilse diziye çevir
export function ensureArray(x) {
  if (!x) return [];
  return Array.isArray(x) ? x : [x];
}

// Basit slug fonksiyonu
export function slug(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}
