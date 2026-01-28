/**
 * AI Recommendations Tests
 */
import {
  getAIComicSuggestions,
  getAIFigureSuggestions,
  getAIModelCarSuggestions,
} from '../src/utils/aiRecommendations';

// Test ortamında API anahtarı override
beforeAll(() => {
  process.env.GROQ_API_KEY = 'test-key';
  process.env.EXPO_PUBLIC_GROQ_API_KEY = 'test-key';
});

// Mock fetch globally
global.fetch = jest.fn();

describe('AI Recommendations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAIComicSuggestions', () => {
    it('should return suggestions for a valid comic', async () => {
      const mockResponse = {
        choices: [
          {
            message: {
              content: JSON.stringify([
                { title: 'Batman #1', author: 'DC Comics', reason: 'Similar superhero theme' },
                { title: 'Detective Comics #27', author: 'DC Comics', reason: 'Same universe' },
              ]),
            },
          },
        ],
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const comic = {
        title: 'The Dark Knight Returns',
        author: 'Frank Miller',
        publisher: 'DC Comics',
      };

      const suggestions = await getAIComicSuggestions(comic);

      expect(suggestions).toHaveLength(2);
      expect(suggestions[0]).toHaveProperty('title');
      expect(suggestions[0]).toHaveProperty('author');
      expect(suggestions[0]).toHaveProperty('reason');
    });

    it('should handle API errors gracefully', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: 'Server error' }),
      });

      const comic = { title: 'Test Comic' };
      const suggestions = await getAIComicSuggestions(comic);

      expect(suggestions).toEqual([]);
    });

    it('should handle rate limit errors', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 429,
        json: async () => ({ error: 'Rate limit exceeded' }),
      });

      const comic = { title: 'Test Comic' };
      const result = await getAIComicSuggestions(comic);

      expect(result).toHaveProperty('error', 'rate_limit');
    });

    it('should handle malformed JSON responses', async () => {
      const mockResponse = {
        choices: [
          {
            message: {
              content: 'Not valid JSON',
            },
          },
        ],
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const comic = { title: 'Test Comic' };
      const suggestions = await getAIComicSuggestions(comic);

      expect(suggestions).toEqual([]);
    });

    it('should limit suggestions to 3 items', async () => {
      const mockResponse = {
        choices: [
          {
            message: {
              content: JSON.stringify([
                { title: 'Comic 1', author: 'Author 1', reason: 'Reason 1' },
                { title: 'Comic 2', author: 'Author 2', reason: 'Reason 2' },
                { title: 'Comic 3', author: 'Author 3', reason: 'Reason 3' },
                { title: 'Comic 4', author: 'Author 4', reason: 'Reason 4' },
                { title: 'Comic 5', author: 'Author 5', reason: 'Reason 5' },
              ]),
            },
          },
        ],
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const comic = { title: 'Test Comic' };
      const suggestions = await getAIComicSuggestions(comic);

      expect(suggestions).toHaveLength(3);
    });
  });

  describe('getAIFigureSuggestions', () => {
    it('should return suggestions for a valid figure', async () => {
      const mockResponse = {
        choices: [
          {
            message: {
              content: JSON.stringify([
                { title: 'Spider-Man Figure', author: 'Hasbro', reason: 'Same brand and scale' },
              ]),
            },
          },
        ],
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const figure = {
        name: 'Iron Man Figure',
        brand: 'Hasbro',
        scale: '6 inch',
      };

      const suggestions = await getAIFigureSuggestions(figure);

      expect(suggestions).toHaveLength(1);
      expect(suggestions[0]).toHaveProperty('title');
    });

    it('should return empty array on network failure', async () => {
      global.fetch.mockRejectedValueOnce(new Error('Network error'));

      const figure = { name: 'Test Figure' };
      const suggestions = await getAIFigureSuggestions(figure);

      expect(suggestions).toEqual([]);
    });
  });

  describe('getAIModelCarSuggestions', () => {
    it('should return suggestions for a valid model car', async () => {
      const mockResponse = {
        choices: [
          {
            message: {
              content: JSON.stringify([
                { title: 'Ford Mustang 1:24', manufacturer: 'Maisto', reason: 'Similar scale' },
              ]),
            },
          },
        ],
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const car = {
        name: 'Chevrolet Corvette',
        brand: 'Hot Wheels',
        scale: '1:24',
      };

      const suggestions = await getAIModelCarSuggestions(car);

      expect(suggestions).toHaveLength(1);
      expect(suggestions[0]).toHaveProperty('title');
    });
  });
});
