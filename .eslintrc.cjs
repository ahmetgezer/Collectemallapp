module.exports = {
  root: true,
  env: {
    es2021: true,
    node: true,
    browser: true,
  },
  globals: {
    __DEV__: 'readonly',
  },
  parserOptions: {
    ecmaVersion: 2021,
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
  },
  extends: ['eslint:recommended'],
  rules: {
    // Global relaxations (keep minimal):
    'no-empty': ['warn', { allowEmptyCatch: true }],
  },
  overrides: [
    {
      files: ['App.js', 'Root.js', 'SON YEDEK APP.js', 'src/Root.js'],
      rules: {
        'no-unused-vars': 'off',
        'no-empty': 'off',
      },
    },
    {
      files: ['**/*.test.js', '**/*.test.jsx', '**/*.test.ts', '**/*.test.tsx'],
      env: { jest: true },
      rules: {
        'no-unused-vars': 'off',
      },
    },
    {
      files: ['src/components/**/*.js', 'src/screens/**/*.js'],
      rules: {
        'no-unused-vars': 'off',
      },
    },
    {
      files: ['src/features/**/components/**/*.js'],
      rules: {
        'no-unused-vars': 'off',
      },
    },
    {
      files: ['src/news/**/*.js'],
      rules: {
        'no-unused-vars': 'off',
      },
    },
    {
      files: ['src/services/coverRecognitionService.js'],
      rules: {
        'no-unused-vars': 'off',
        'no-undef': 'off',
      },
    },
    {
      files: ['src/utils/performance.js'],
      rules: {
        'no-unused-vars': 'off',
      },
    },
    {
      files: ['scripts/find-i18n-issues.js'],
      rules: {
        'no-useless-escape': 'off',
      },
    },
    {
      files: ['BarcodeScanner.js', 'StoreTest.js'],
      rules: {
        'no-unused-vars': 'off',
      },
    },
  ],
};
