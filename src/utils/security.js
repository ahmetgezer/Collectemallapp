// Lightweight SHA-256 (pure JS) + salt utilities (no UI impact)
// Source adapted from public domain implementations; minimized for local PIN hashing.

function rightRotate(value, amount) {
  return (value >>> amount) | (value << (32 - amount));
}

export function sha256(ascii) {
  const maxWord = 2 ** 32;
  let result = '';
  const words = [];
  const asciiBitLength = ascii.length * 8;

  let hash = (sha256.h = sha256.h || []);
  let k = (sha256.k = sha256.k || []);
  let primeCounter = k.length;

  if (primeCounter === 0) {
    let candidate = 2;
    while (primeCounter < 64) {
      let isPrime = true;
      for (let i = 2; i * i <= candidate; i++) {
        if (candidate % i === 0) {
          isPrime = false;
          break;
        }
      }
      if (isPrime) {
        const frac = Math.pow(candidate, 1 / 3) % 1;
        k[primeCounter] = (frac * maxWord) | 0;
        const sqrtFrac = Math.sqrt(candidate) % 1;
        hash[primeCounter < 8 ? primeCounter : primeCounter - 8] =
          primeCounter < 8 ? (sqrtFrac * maxWord) | 0 : hash[primeCounter - 8];
        primeCounter++;
      }
      candidate++;
    }
  }

  ascii += '\u0080';
  while ((ascii.length % 64) - 56) ascii += '\u0000';

  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    words[i >> 2] |= j << ((3 - (i % 4)) * 8);
  }

  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  const w = new Array(64);
  let a, b, c, d, e, f, g, h;
  const H = hash.slice(0, 8);

  for (let i = 0; i < words.length; ) {
    a = H[0];
    b = H[1];
    c = H[2];
    d = H[3];
    e = H[4];
    f = H[5];
    g = H[6];
    h = H[7];

    for (let j = 0; j < 64; j++) {
      const wj =
        j < 16
          ? words[i + j]
          : (w[j - 2] +
              (rightRotate(w[j - 15], 7) ^ rightRotate(w[j - 15], 18) ^ (w[j - 15] >>> 3)) +
              w[j - 7] +
              (rightRotate(w[j - 2], 17) ^ rightRotate(w[j - 2], 19) ^ (w[j - 2] >>> 10))) |
            0;
      w[j] = wj;

      const t1 =
        (h +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & f) ^ (~e & g)) +
          k[j] +
          wj) |
        0;
      const t2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & b) ^ (a & c) ^ (b & c));

      h = g;
      g = f;
      f = e;
      e = (d + t1) | 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) | 0;
    }

    H[0] = (H[0] + a) | 0;
    H[1] = (H[1] + b) | 0;
    H[2] = (H[2] + c) | 0;
    H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0;
    H[5] = (H[5] + f) | 0;
    H[6] = (H[6] + g) | 0;
    H[7] = (H[7] + h) | 0;

    i += 16;
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (H[i] >> (j * 8)) & 255;
      result += (b < 16 ? 0 : '') + b.toString(16);
    }
  }
  return result;
}

export function generateSalt(len = 16) {
  let out = '';
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function hashPinWithSalt(pin, salt) {
  return sha256(String(pin) + ':' + salt);
}
