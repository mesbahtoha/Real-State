'use client';

import { useRouter } from 'next/navigation';
import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useSitePath } from '@/hooks/useSitePath';
import { useLang, useT } from '@/i18n/client';
import { LANG_COOKIE, localHref, type Lang } from '@/i18n/core';
import { cn } from '@/lib/utils';

const root = () => document.documentElement;
function watchTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}
/** The inline script in Document sets the theme before the first paint; this only follows it. */
export const useDark = () => useSyncExternalStore(watchTheme, () => root().dataset.theme === 'dark', () => false);

const box = 'inline-flex h-10 min-w-10 items-center justify-center rounded-md px-2.5 font-semibold hover:bg-mist-deep';

export function ThemeToggle({ className }: { className?: string }) {
  const t = useT();
  const dark = useDark();
  const flip = () => {
    const next = dark ? 'light' : 'dark';
    root().dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage can be blocked; the choice then lasts until the page is reloaded.
    }
  };
  return (
    <button type="button" aria-label={t('Dark mode')} aria-pressed={dark} title={t(dark ? 'Switch to light mode' : 'Switch to dark mode')} onClick={flip} className={cn(box, className)}>
      <Moon className="h-5 w-5 dark:hidden" aria-hidden="true" />
      <Sun className="hidden h-5 w-5 dark:block" aria-hidden="true" />
    </button>
  );
}

const remember = (lang: Lang) => {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
};
const other = (lang: Lang): Lang => (lang === 'en' ? 'bn' : 'en');
/** Each written in its own language. */
const NAMES = { en: 'English', bn: 'বাংলা' } as const;

/** Leads to this same page in the other language. */
export function LanguageLink({ className }: { className?: string }) {
  const next = other(useLang());
  const href = localHref(next, useSitePath());
  return (
    // A full load, because the language belongs to the whole document.
    <a
      href={href}
      lang={next}
      hrefLang={next}
      className={cn(box, className)}
      onClick={(e) => {
        remember(next);
        // Keeps the filters of a search.
        e.currentTarget.href = href + window.location.search;
      }}
    >
      {NAMES[next]}
    </a>
  );
}

/** The admin area keeps its addresses, so it is drawn again in the new language. */
export function LanguageButton({ className }: { className?: string }) {
  const router = useRouter();
  const next = other(useLang());
  return (
    <button
      type="button"
      lang={next}
      className={cn(box, className)}
      onClick={() => {
        remember(next);
        router.refresh();
      }}
    >
      {NAMES[next]}
    </button>
  );
}
