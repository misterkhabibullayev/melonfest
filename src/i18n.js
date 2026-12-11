import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslation from './locales/en/translation.json';
import uzTranslation from './locales/uz/translation.json';
import ruTranslation from './locales/ru/translation.json';
import esTranslation from './locales/es/translation.json';
import frTranslation from './locales/fr/translation.json';
import zhTranslation from './locales/zh/translation.json';
import jaTranslation from './locales/ja/translation.json';

const resources = {
  en: { translation: enTranslation },
  uz: { translation: uzTranslation },
  ru: { translation: ruTranslation },
  es: { translation: esTranslation },
  fr: { translation: frTranslation },
  zh: { translation: zhTranslation },
  ja: { translation: jaTranslation },
};

// Detect saved language or default to English
const savedLang = localStorage.getItem('i18nextLng') || 'en';
const validLangs = ['en', 'uz', 'ru', 'es', 'fr', 'zh', 'ja'];
const initialLang = validLangs.includes(savedLang) ? savedLang : 'en';

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: initialLang,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLang;
  i18n.on('languageChanged', (lng) => {
    document.documentElement.lang = lng;
  });
}

export default i18n;
