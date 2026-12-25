'use client';

import { useRouter } from 'next/navigation';
import { useSitePath } from '@/hooks/useSitePath';
import { useLang } from '@/i18n/client';
import { LANG_COOKIE, localHref, type Lang } from '@/i18n/core';
import { cn } from '@/lib/utils';

const box = 'inline-flex h-10 min-w-10 items-center justify-center rounded-md px-2.5 font-semibold hover:bg-mist-deep';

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
