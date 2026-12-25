import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Providers } from '@/app/providers';
import { Document } from '@/components/layout/Document';
import { I18nProvider } from '@/i18n/client';
import { adminDictionary, getAdminLang } from '@/i18n/server';
import { getSettings } from '@/lib/server-api';

export async function generateMetadata(): Promise<Metadata> {
  const { faviconUrl } = await getSettings();
  return {
    title: { default: 'Admin', template: '%s | Admin' },
    robots: { index: false, follow: false },
    icons: faviconUrl ? { icon: faviconUrl } : undefined,
  };
}
export const viewport: Viewport = { themeColor: '#12302E' };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const lang = await getAdminLang();
  return (
    <Document lang={lang}>
      <I18nProvider lang={lang} dictionary={adminDictionary(lang)}>
        <Providers>{children}</Providers>
      </I18nProvider>
    </Document>
  );
}
