// Unit tests for PIN security utilities (invisible)
import { sha256, generateSalt, hashPinWithSalt } from '../src/utils/security';

describe('Security utilities', () => {
  test('sha256 produces consistent hash', () => {
    const hash1 = sha256('test123');
    const hash2 = sha256('test123');
    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(64); // SHA-256 is 256 bits = 64 hex chars
  });

  test('sha256 produces different hashes for different inputs', () => {
    const hash1 = sha256('password1');
    const hash2 = sha256('password2');
    expect(hash1).not.toBe(hash2);
  });

  test('generateSalt produces random strings', () => {
    const salt1 = generateSalt(16);
    const salt2 = generateSalt(16);
    expect(salt1).toHaveLength(16);
    expect(salt2).toHaveLength(16);
    expect(salt1).not.toBe(salt2);
  });

  test('hashPinWithSalt produces consistent hash with same salt', () => {
    const pin = '1234';
    const salt = 'fixedSalt123';
    const hash1 = hashPinWithSalt(pin, salt);
    const hash2 = hashPinWithSalt(pin, salt);
    expect(hash1).toBe(hash2);
  });

  test('hashPinWithSalt produces different hash with different salt', () => {
    const pin = '1234';
    const salt1 = 'salt1';
    const salt2 = 'salt2';
    const hash1 = hashPinWithSalt(pin, salt1);
    const hash2 = hashPinWithSalt(pin, salt2);
    expect(hash1).not.toBe(hash2);
  });

  test('hashPinWithSalt produces different hash for different PINs', () => {
    const salt = 'fixedSalt';
    const hash1 = hashPinWithSalt('1234', salt);
    const hash2 = hashPinWithSalt('5678', salt);
    expect(hash1).not.toBe(hash2);
  });
});
