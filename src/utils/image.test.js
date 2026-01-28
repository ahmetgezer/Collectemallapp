/* eslint-env jest */
import { resizeImage } from './image';

// Mock expo-image-manipulator
jest.mock('expo-image-manipulator', () => ({
  manipulateAsync: async (uri, actions, opts) => ({ uri: uri + '?resized' }),
  SaveFormat: { JPEG: 'jpeg' },
}));

test('resizeImage returns manipulated uri', async () => {
  const out = await resizeImage('file://demo.jpg');
  expect(out).toBe('file://demo.jpg?resized');
});
