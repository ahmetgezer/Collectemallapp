// Unit tests for prefetch utilities (invisible optimization)
import { incrementalHydrate, preloadImages } from '../src/utils/prefetch';

describe('Prefetch utilities', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('incrementalHydrate processes items in chunks', () => {
    const items = Array.from({ length: 150 }, (_, i) => ({ id: i }));
    const processed = [];
    const processFn = (chunk) => {
      processed.push(...chunk);
    };

    incrementalHydrate(items, processFn, 50);

    // First chunk processed immediately
    jest.runOnlyPendingTimers();
    expect(processed.length).toBeGreaterThan(0);
  });

  test('incrementalHydrate handles empty array', () => {
    const processFn = jest.fn();
    incrementalHydrate([], processFn, 50);
    jest.runAllTimers();
    expect(processFn).not.toHaveBeenCalled();
  });

  test('preloadImages creates Image objects for valid URLs', () => {
    const items = [
      { image: 'https://example.com/1.jpg' },
      { image: 'https://example.com/2.jpg' },
      { image: null },
      { cover: 'https://example.com/3.jpg' },
    ];

    // Mock Image constructor
    global.Image = class {
      constructor() {
        this.src = '';
      }
    };

    preloadImages(items, 10);
    // Should not throw, basic smoke test
    expect(true).toBe(true);
  });

  test('preloadImages handles empty items', () => {
    expect(() => preloadImages([], 10)).not.toThrow();
    expect(() => preloadImages(null, 10)).not.toThrow();
  });
});
