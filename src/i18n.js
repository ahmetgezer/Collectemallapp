import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import tr from '../locales/tr/translation.json';
import en from '../locales/en/translation.json';

const resources = {
  tr: { translation: tr },
  en: { translation: en },
};

// Güvenli locale algılama
const detectedLocale =
  Localization.locale && typeof Localization.locale === 'string'
    ? Localization.locale
    : Localization.getLocales && Localization.getLocales()[0]?.languageTag
      ? Localization.getLocales()[0].languageTag
      : 'en';

i18n.use(initReactI18next).init({
  resources,
  lng: detectedLocale.split('-')[0],
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
