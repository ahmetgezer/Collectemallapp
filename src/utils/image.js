// Shared image helpers
let ImageManipulator = null;

export async function resizeImage(uri) {
  try {
    if (!ImageManipulator) {
      try {
        // Prefer require in Node/Jest to allow mocking without ESM flags
        // eslint-disable-next-line global-require
        const modCjs = require('expo-image-manipulator');
        ImageManipulator = modCjs?.default ?? modCjs;
      } catch (err) {
        console.log('expo-image-manipulator not available', err);
        return uri;
      }
    }
    const r = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: 1200 } }], {
      compress: 0.85,
      format: ImageManipulator.SaveFormat.JPEG,
      base64: false,
    });
    return r.uri;
  } catch (e) {
    console.log('resizeImage failed', e);
    return uri;
  }
}
