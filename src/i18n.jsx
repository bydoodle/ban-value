import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from './locales/en/translation.json'
import ua from './locales/ua/translation.json'
import pt from './locales/pt/translation.json'
import es from './locales/es/translation.json'
import fa from './locales/fa/translation.json'

const savedLanguage = localStorage.getItem("language") || "en";

i18n.use(initReactI18next).init({
    resources: {
        en: {translation: en},
        ua: {translation: ua},
        pt: {translation: pt},
        es: {translation: es},
        fa: {translation: fa}
    },
    lng: savedLanguage,
    fallbackLng: 'en',
    interpolation: {
        escapeValue: false
    }
})

export default i18n;