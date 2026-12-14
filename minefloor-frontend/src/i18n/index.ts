import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import es from './locales/es.json';
import ptBR from './locales/pt-BR.json';
import { detectLanguage, loadPrefs, savePrefs, type Language } from '../storage/prefs';

void i18n.use(initReactI18next).init({
  resources: {
    'pt-BR': { translation: ptBR },
    en: { translation: en },
    es: { translation: es },
  },
  lng: loadPrefs().language ?? detectLanguage(),
  fallbackLng: 'pt-BR',
  interpolation: { escapeValue: false },
});

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
});
document.documentElement.lang = i18n.language;

export function changeLanguage(lng: Language): void {
  savePrefs({ language: lng });
  void i18n.changeLanguage(lng);
}

export default i18n;
