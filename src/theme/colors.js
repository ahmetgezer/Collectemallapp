// src/theme/colors.js

/* === Color utilities === */
export const hexToRgb = (hex = '#000') => {
  const h = hex.replace('#', '');
  const v =
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h;
  const n = parseInt(v, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
};

export const isDarkColor = (hex) => {
  try {
    const { r, g, b } = hexToRgb(hex);
    const toL = (c) => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    const L = 0.2126 * toL(r) + 0.7152 * toL(g) + 0.0722 * toL(b);
    return L < 0.5;
  } catch {
    return false;
  }
};

export const stringToColor = (s = '') => {
  //   // deterministik ton uret
  let h = 0;
  const str = String(s);
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360;
  // HSL -> RGB -> HEX (RN-safe)
  const l = 0.45,
    sat = 0.65,
    hue = h / 360;
  const f = (n) => {
    const k = (n + hue * 12) % 12;
    const a = sat * Math.min(l, 1 - l);
    const c = l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
    return Math.round(255 * c);
  };
  const r = f(0),
    g = f(8),
    b = f(4);
  const toHex = (x) => x.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

export const initials = (t = '') => {
  const p = t.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  const s = p.map((w) => (w[0] || '').toUpperCase()).join('');
  return s || '--';
};
