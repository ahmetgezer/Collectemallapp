module.exports = {
  CryptoDigestAlgorithm: {
    SHA256: 'SHA-256',
  },
  digestStringAsync: async (_algo, value) => `mocked-hash-${String(value || '')}`,
};
