import { Anek_Bangla, Hind_Siliguri } from 'next/font/google';
import type { ReactNode } from 'react';
import type { Lang } from '@/i18n/core';
import '@/app/globals.css';

// Both families are drawn for Bangla and Latin together, so ৳ and Bangla text match the rest.
// `subsets` only lists what to preload; the Bangla files are fetched when a page uses them.
const display = Anek_Bangla({ subsets: ['latin'], axes: ['wdth'], variable: '--font-display', display: 'swap' });
const body = Hind_Siliguri({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-body', display: 'swap' });

/** Runs before anything is painted, so dark pages never flash white. Without a choice it follows the device. */
const THEME = `(function(){var t;try{t=localStorage.getItem('theme')}catch(e){}document.documentElement.dataset.theme=t==='dark'||t==='light'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'})()`;

/** The html and body shared by the public site, the admin area and the last-resort 404 page. */
export function Document({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} className={`${display.variable} ${body.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
        {children}
      </body>
    </html>
  );
}
