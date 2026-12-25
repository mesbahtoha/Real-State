'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { translate, type Dictionary, type Lang, type T } from './core';

const I18n = createContext<{ lang: Lang; t: T }>({ lang: 'en', t: (text, vars) => translate(null, text, vars) });

export function I18nProvider({ lang, dictionary, children }: { lang: Lang; dictionary: Dictionary | null; children: ReactNode }) {
  const value = useMemo(() => ({ lang, t: ((text, vars) => translate(dictionary, text, vars)) as T }), [lang, dictionary]);
  return <I18n.Provider value={value}>{children}</I18n.Provider>;
}

export const useT = (): T => useContext(I18n).t;
export const useLang = (): Lang => useContext(I18n).lang;
