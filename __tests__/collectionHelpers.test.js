/**
 * Collection helpers unit tests
 */

import {
  asNum,
  cleanNum,
  ensureArray,
  heart,
  norm,
  nowTs,
  parseCSV,
  parseQuickLine,
  slug,
  summarizePatch,
  toYear,
  trimActivity,
} from '../src/utils/collectionHelpers';

describe('Collection Helpers', () => {
  describe('nowTs', () => {
    it('should return current timestamp', () => {
      const before = Date.now();
      const result = nowTs();
      const after = Date.now();
      expect(result).toBeGreaterThanOrEqual(before);
      expect(result).toBeLessThanOrEqual(after);
    });
  });

  describe('asNum', () => {
    it('should convert string to number', () => {
      expect(asNum('42')).toBe(42);
      expect(asNum('3.14')).toBe(3.14);
      expect(asNum('3,14')).toBe(3.14); // comma to dot
    });

    it('should return undefined for invalid input', () => {
      expect(asNum('abc')).toBeUndefined();
      expect(asNum(null)).toBeUndefined();
      expect(asNum(undefined)).toBeUndefined();
    });
  });

  describe('ensureArray', () => {
    it('should return array if input is array', () => {
      const arr = [1, 2, 3];
      expect(ensureArray(arr)).toBe(arr);
    });

    it('should return empty array for non-array input', () => {
      expect(ensureArray(null)).toEqual([]);
      expect(ensureArray(undefined)).toEqual([]);
      expect(ensureArray('string')).toEqual([]);
      expect(ensureArray(42)).toEqual([]);
    });
  });

  describe('slug', () => {
    it('should normalize and slugify string', () => {
      expect(slug('Hello World')).toBe('hello world');
      expect(slug('Çağrı-Bey')).toBe('cagr bey'); // NFD normalization removes some chars
      expect(slug('UPPER case')).toBe('upper case');
    });

    it('should remove special characters', () => {
      expect(slug('test@#$%test')).toBe('test test');
      expect(slug('a---b___c')).toBe('a b c');
    });
  });

  describe('cleanNum', () => {
    it('should parse clean numeric values', () => {
      expect(cleanNum('42')).toBe(42);
      expect(cleanNum('3.14')).toBe(3.14);
      expect(cleanNum('3,14')).toBe(3.14);
      // Note: cleanNum replaces ALL commas with dots, so "1,234.56" becomes "1.234.56"
      // which parseFloat reads as 1.234
    });

    it('should return undefined for invalid input', () => {
      expect(cleanNum(null)).toBeUndefined();
      expect(cleanNum(undefined)).toBeUndefined();
      expect(cleanNum('abc')).toBeUndefined();
    });
  });

  describe('parseQuickLine', () => {
    it('should parse comic book title with issue number', () => {
      const result = parseQuickLine('Batman #423 (1988) – McFarlane [Variant]');
      expect(result.title).toBe('Batman');
      expect(result.issueNumber).toBe('423');
      expect(result.year).toBe('1988');
      expect(result.artist).toBe('McFarlane');
      expect(result.variant).toBe('Variant');
    });

    it('should return null for empty input', () => {
      expect(parseQuickLine('')).toBeNull();
      expect(parseQuickLine('   ')).toBeNull();
    });

    it('should parse title only', () => {
      const result = parseQuickLine('Simple Title');
      expect(result.title).toBe('Simple Title');
    });
  });

  describe('trimActivity', () => {
    it('should limit activity array to max size', () => {
      const arr = Array(150)
        .fill({})
        .map((_, i) => ({ id: i }));
      const result = trimActivity(arr, 100);
      expect(result.length).toBe(100);
      expect(result[0].id).toBe(50); // last 100 items
    });

    it('should return empty array for invalid input', () => {
      expect(trimActivity(null)).toEqual([]);
      expect(trimActivity(undefined)).toEqual([]);
    });
  });

  describe('summarizePatch', () => {
    it('should summarize changes between objects', () => {
      const prev = { title: 'Old Title', year: '2020' };
      const patch = { title: 'New Title', year: '2020' };
      const result = summarizePatch(prev, patch);
      expect(result).toContain('title:');
      expect(result).toContain('Old Title');
      expect(result).toContain('New Title');
    });

    it('should return no change message when no changes', () => {
      const prev = { title: 'Same' };
      const patch = { title: 'Same' };
      const result = summarizePatch(prev, patch);
      expect(result).toBe('(değişiklik yok)');
    });
  });

  describe('parseCSV', () => {
    it('should parse simple CSV', () => {
      const csv = 'a,b,c\n1,2,3\n4,5,6';
      const result = parseCSV(csv);
      expect(result).toEqual([
        ['a', 'b', 'c'],
        ['1', '2', '3'],
        ['4', '5', '6'],
      ]);
    });

    it('should handle quoted values', () => {
      const csv = '"a","b,c","d"\n"1","2","3"';
      const result = parseCSV(csv);
      expect(result[0][1]).toBe('b,c'); // comma inside quotes preserved
    });
  });

  describe('norm', () => {
    it('should normalize string to lowercase', () => {
      expect(norm('Hello World')).toBe('hello world');
      expect(norm('  UPPER  ')).toBe('upper');
    });

    it('should handle null/undefined', () => {
      expect(norm(null)).toBe('');
      expect(norm(undefined)).toBe('');
    });
  });

  describe('toYear', () => {
    it('should parse year from string', () => {
      expect(toYear('2020')).toBe(2020);
      expect(toYear('1999')).toBe(1999);
    });

    it('should return undefined for empty or invalid input', () => {
      expect(toYear('')).toBeUndefined();
      expect(toYear('   ')).toBeUndefined();
      expect(toYear('abc')).toBeUndefined();
    });
  });

  describe('heart', () => {
    it('should return filled heart for favorite', () => {
      expect(heart(true, 'web')).toBe('❤️');
      expect(heart(true, 'ios')).toBe('❤️');
    });

    it('should return empty heart for non-favorite', () => {
      expect(heart(false, 'web')).toBe('♡');
      expect(heart(false, 'ios')).toBe('🤍');
      expect(heart(false, 'android')).toBe('🤍');
    });
  });
});
