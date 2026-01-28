/* eslint-env jest */
import { ensureArray, slug } from './helpers';

test('ensureArray converts primitives', () => {
  expect(ensureArray('x')).toEqual(['x']);
  expect(ensureArray(null)).toEqual([]);
});

test('slug normalizes string', () => {
  expect(slug('Hello World!')).toBe('hello-world');
});
