import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Document } from '@/components/layout/Document';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { NavProgress } from '@/components/layout/NavProgress';
import { FloatingWhatsApp } from '@/components/layout/WhatsAppLink';
import { env } from '@/config/env';
import { I18nProvider } from '@/i18n/client';
import { isLang, LANGS } from '@/i18n/core';
import { getLang, getT, siteDictionary, translator } from '@/i18n/server';
import { getSettings, getSocialLinks, siteName } from '@/lib/server-api';

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata(): Promise<Metadata> {
  const [settings, name, lang, t] = await Promise.all([getSettings(), siteName(), getLang(), getT()]);
  return {
    metadataBase: new URL(env.siteUrl),
    title: { default: t(settings.siteTitle || name), template: `%s | ${name}` },
    description: t(settings.siteDescription || 'Flats, houses, land and commercial space across Bangladesh.'),
    openGraph: { siteName: name, type: 'website', locale: lang === 'bn' ? 'bn_BD' : 'en_BD', images: ['/og.jpg'] },
    twitter: { card: 'summary_large_image' },
    icons: settings.faviconUrl ? { icon: settings.faviconUrl } : undefined,
  };
}

export const viewport: Viewport = { themeColor: '#12302E' };

export default async function SiteLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  // Only for file-like addresses that match no file, which the proxy lets through.
  if (!isLang(lang)) notFound();
  const t = translator(lang);
  const [settings, social, name] = await Promise.all([getSettings(), getSocialLinks(), siteName()]);
  return (
    <Document lang={lang}>
      <I18nProvider lang={lang} dictionary={siteDictionary(lang)}>
        <NavProgress />
        <a href="#main" className="sr-only z-50 rounded-md bg-sun text-onsun px-4 py-2 font-semibold text-onsun focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          {t('Skip to content')}
        </a>
        <Navbar name={name} logoUrl={settings.logoUrl} phone={settings.phone} />
        <main id="main" className="min-h-[70vh]">
          {children}
        </main>
        <Footer name={name} settings={settings} social={social} />
        {settings.whatsappNumber && <FloatingWhatsApp phone={settings.whatsappNumber} />}
      </I18nProvider>
    </Document>
  );
}
