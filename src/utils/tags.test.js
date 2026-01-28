/* eslint-env jest */
import { parseTags, stringifyTags } from './tags';

describe('tags utils', () => {
  test('parseTags splits by ; or , trims and dedupes', () => {
    expect(parseTags('a; b, c ; a,, , d')).toEqual(['a', 'b', 'c', 'd']);
  });

  test('parseTags handles empty and non-strings', () => {
    expect(parseTags(123)).toEqual([]);
    expect(parseTags(null)).toEqual([]);
    expect(parseTags(undefined)).toEqual([]);
    expect(parseTags('')).toEqual([]);
    expect(parseTags(' ; , ')).toEqual([]);
  });

  test('stringifyTags joins with ; space and skips empties', () => {
    expect(stringifyTags(['a', 'b', 'c'])).toBe('a; b; c');
    expect(stringifyTags(['a', '', null, 'b'])).toBe('a; b');
    expect(stringifyTags('not-array')).toBe('');
  });
});
