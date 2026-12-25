import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { NavProgress } from '@/components/layout/NavProgress';
import { FloatingWhatsApp } from '@/components/layout/WhatsAppLink';
import { getSettings, getSocialLinks, siteName } from '@/lib/server-api';

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const [settings, social, name] = await Promise.all([getSettings(), getSocialLinks(), siteName()]);
  return (
    <>
      <NavProgress />
      <a href="#main" className="sr-only z-50 rounded-md bg-sun px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Navbar name={name} logoUrl={settings.logoUrl} phone={settings.phone} />
      <main id="main" className="min-h-[70vh]">
        {children}
      </main>
      <Footer name={name} settings={settings} social={social} />
      {settings.whatsappNumber && <FloatingWhatsApp phone={settings.whatsappNumber} />}
    </>
  );
}
