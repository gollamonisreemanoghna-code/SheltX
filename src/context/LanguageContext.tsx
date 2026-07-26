import React, { createContext, useContext, useState, useEffect } from 'react';
import { LanguageCode } from '../types';
import { TRANSLATIONS } from '../data/translations';

export interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  formatNumber: (num: number) => string;
  formatCurrency: (amount: number, currency?: string) => string;
  formatDate: (date: Date | string | number) => string;
  formatTime: (date: Date | string | number) => string;
  formatRelativeTime: (minutesOrTimestamp: number | string | Date) => string;
  dir: 'ltr' | 'rtl';
}

const BCP47_LOCALE_MAP: Record<LanguageCode, string> = {
  en: 'en-US',
  te: 'te-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  mr: 'mr-IN',
  gu: 'gu-IN',
  pa: 'pa-IN',
  bn: 'bn-IN',
  or: 'or-IN',
  ur: 'ur-PK',
  ar: 'ar-SA',
  fr: 'fr-FR',
  es: 'es-ES',
  de: 'de-DE',
  ja: 'ja-JP',
  ko: 'ko-KR',
  zh: 'zh-CN',
  ru: 'ru-RU',
  pt: 'pt-BR',
};

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
export const TranslationContext = LanguageContext;

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('sheltrx_language');
    return (saved as LanguageCode) || 'en';
  });

  const dir: 'ltr' | 'rtl' = language === 'ar' || language === 'ur' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
  }, [language, dir]);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('sheltrx_language', lang);
  };

  const t = (key: string, params?: Record<string, string | number>): string => {
    const langDict = TRANSLATIONS[language] || TRANSLATIONS['en'] || {};
    
    // Plural key resolution if params.count is present
    let lookupKey = key;
    if (params && typeof params.count === 'number' && params.count !== 1) {
      if (langDict[`${key}_plural`]) {
        lookupKey = `${key}_plural`;
      }
    }

    let translation = langDict[lookupKey] || TRANSLATIONS['en']?.[lookupKey] || langDict[key] || TRANSLATIONS['en']?.[key];

    if (!translation) {
      // Fallback: humanize camelCase or return key
      translation = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    }

    if (params) {
      Object.entries(params).forEach(([paramKey, paramVal]) => {
        translation = translation.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramVal));
      });
    }

    return translation;
  };

  const locale = BCP47_LOCALE_MAP[language] || 'en-US';

  const formatNumber = (num: number): string => {
    try {
      return new Intl.NumberFormat(locale).format(num);
    } catch {
      return String(num);
    }
  };

  const formatCurrency = (amount: number, currency: string = 'INR'): string => {
    try {
      return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
    } catch {
      return `${currency} ${amount}`;
    }
  };

  const formatDate = (date: Date | string | number): string => {
    try {
      const d = new Date(date);
      return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(d);
    } catch {
      return String(date);
    }
  };

  const formatTime = (date: Date | string | number): string => {
    try {
      const d = new Date(date);
      return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(d);
    } catch {
      return String(date);
    }
  };

  const formatRelativeTime = (minutesOrTimestamp: number | string | Date): string => {
    try {
      let mins = 0;
      if (typeof minutesOrTimestamp === 'number') {
        mins = minutesOrTimestamp;
      } else {
        const d = new Date(minutesOrTimestamp).getTime();
        const now = Date.now();
        mins = Math.round((now - d) / 60000);
      }

      if (mins <= 0) return t('justNow');
      if (mins < 60) return t('minsAgo', { count: mins });
      const hours = Math.floor(mins / 60);
      if (hours < 24) return t('hoursAgo', { count: hours });
      const days = Math.floor(hours / 24);
      return t('daysAgo', { count: days });
    } catch {
      return `${minutesOrTimestamp}`;
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        formatNumber,
        formatCurrency,
        formatDate,
        formatTime,
        formatRelativeTime,
        dir,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const useTranslation = useLanguage;
