// Jest mock for react-i18next useTranslation
export const useTranslation = () => ({
  t: (key) => key,
  i18n: { changeLanguage: () => new Promise(() => {}) },
});
