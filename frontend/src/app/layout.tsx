import type { Metadata, Viewport } from 'next';
import { Anek_Bangla, Hind_Siliguri } from 'next/font/google';
import type { ReactNode } from 'react';
import { env } from '@/config/env';
import { getSettings, siteName } from '@/lib/server-api';
import './globals.css';

// Both families are drawn for Bangla and Latin together, so ৳ and Bangla text match the rest.
// `subsets` only lists what to preload; the Bangla files are fetched when a page uses them.
const display = Anek_Bangla({ subsets: ['latin'], axes: ['wdth'], variable: '--font-display', display: 'swap' });
const body = Hind_Siliguri({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-body', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const [settings, name] = await Promise.all([getSettings(), siteName()]);
  return {
    metadataBase: new URL(env.siteUrl),
    title: { default: settings.siteTitle || name, template: `%s | ${name}` },
    description: settings.siteDescription || 'Flats, houses, land and commercial space across Bangladesh.',
    openGraph: { siteName: name, type: 'website', locale: 'en_BD', images: ['/og.jpg'] },
    twitter: { card: 'summary_large_image' },
    icons: settings.faviconUrl ? { icon: settings.faviconUrl } : undefined,
  };
}

export const viewport: Viewport = { themeColor: '#12302E' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
