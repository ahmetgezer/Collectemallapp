// Jest manual mocks for Expo modules
// Fixes TypeError: Cannot read properties of undefined (reading 'OS')

module.exports = {
  OS: 'ios',
  select: (obj) => obj['ios'],
};
