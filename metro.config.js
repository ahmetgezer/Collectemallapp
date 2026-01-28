const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Prefer React Native entrypoints for libraries that publish platform-specific builds (e.g. Firebase).
// Using package "exports" resolution here can cause mixed builds (CJS/ESM) and runtime issues.
config.resolver = {
  ...config.resolver,
  unstable_enablePackageExports: false,
  resolverMainFields: ['react-native', 'browser', 'main'],
};

// Türkçe karakter desteği için transformer ayarları
config.transformer = {
  ...config.transformer,
  minifierConfig: {
    ...config.transformer?.minifierConfig,
    keep_classnames: true,
    keep_fnames: true,
    mangle: {
      ...config.transformer?.minifierConfig?.mangle,
      keep_classnames: true,
      keep_fnames: true,
    },
  },
};

module.exports = config;
