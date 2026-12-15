'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getUiTranslation } from '@/lib/i18n';

// A safe default prevents shared UI from crashing during Next.js route transitions
// or while a page is rendered outside the app shell (such as an auth preview).
const fallbackLanguage = {
  language: 'en',
  setLanguage: () => {},
  t: (key) => getUiTranslation('en', key),
};
const LanguageContext = createContext(fallbackLanguage);

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState('en');

  useEffect(() => {
    const saved = localStorage.getItem('language');
    if (saved && ['en', 'hi', 'kn', 'te'].includes(saved)) setLanguageState(saved);
    document.documentElement.lang = saved && ['en', 'hi', 'kn', 'te'].includes(saved) ? saved : 'en';
  }, []);

  const setLanguage = (next) => {
    setLanguageState(next);
    localStorage.setItem('language', next);
    document.documentElement.lang = next;
  };

  const value = useMemo(() => ({ language, setLanguage, t: (key) => getUiTranslation(language, key) }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  return context || fallbackLanguage;
}
