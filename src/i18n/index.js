import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from '../../locales/en/translation.json';
import tr from '../../locales/tr/translation.json';

const MOJIBAKE_MAP = [
  ['\u00C3\u00A7', '\u00E7'],
  ['\u00C3\u0087', '\u00C7'],
  ['\u00C4\u00B1', '\u0131'],
  ['\u00C4\u00B0', '\u0130'],
  ['\u00C4\u009F', '\u011F'],
  ['\u00C4\u009E', '\u011E'],
  ['\u00C3\u00B6', '\u00F6'],
  ['\u00C3\u0096', '\u00D6'],
  ['\u00C3\u00BC', '\u00FC'],
  ['\u00C3\u009C', '\u00DC'],
  ['\u00C5\u009F', '\u015F'],
  ['\u00C5\u009E', '\u015E'],
  ['\u00E2\u20AC\u2122', '\u2019'],
  ['\u00E2\u20AC\u201C', '\u201C'],
  ['\u00E2\u20AC\u009D', '\u201D'],
  ['\u00E2\u20AC\u2013', '\u2013'],
  ['\u00E2\u20AC\u2014', '\u2014'],
  ['\u00E2\u20AC\u2026', '\u2026'],
];

function fixMojibake(value) {
  if (typeof value !== 'string') return value;
  let next = value;
  for (const [from, to] of MOJIBAKE_MAP) {
    if (next.includes(from)) next = next.split(from).join(to);
  }
  return next;
}

const fixEncodingPostProcessor = {
  type: 'postProcessor',
  name: 'fixEncoding',
  process(value) {
    return fixMojibake(value);
  },
};

let _expoLocalization;
function getExpoLocalization() {
  if (_expoLocalization !== undefined) return _expoLocalization;
  try {
    // eslint-disable-next-line global-require
    _expoLocalization = require('expo-localization');
  } catch {
    _expoLocalization = null;
  }
  return _expoLocalization;
}

function detectDeviceLanguage() {
  try {
    const Localization = getExpoLocalization();
    const deviceLocale =
      Array.isArray(Localization?.getLocales?.()) && Localization.getLocales().length
        ? Localization.getLocales()[0]?.languageCode
        : null;
    const deviceCode = String(deviceLocale || '').toLowerCase();
    if (deviceCode) return deviceCode === 'tr' ? 'tr' : 'en';

    const locale = Intl?.DateTimeFormat?.().resolvedOptions?.().locale || '';
    const code = String(locale).split(/[-_]/)[0].toLowerCase();
    return code === 'tr' ? 'tr' : 'en';
  } catch {
    return 'tr';
  }
}

export const SUPPORTED_LANGUAGES = ['tr', 'en'];
export const DEFAULT_LANGUAGE = detectDeviceLanguage();

i18n
  .use(fixEncodingPostProcessor)
  .use(initReactI18next)
  .init({
    resources: {
      tr: { translation: tr },
      en: { translation: en },
    },
    lng: DEFAULT_LANGUAGE,
    fallbackLng: 'tr',
    keySeparator: false,
    postProcess: ['fixEncoding'],
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
    returnNull: false,
    returnEmptyString: false,
  });

export default i18n;
