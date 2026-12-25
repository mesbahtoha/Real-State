import type { Metadata } from 'next';
import { Navbar, Footer, FloatingWhatsApp } from '@/components/layout/SiteChrome';
import { Providers } from '../providers';

export const metadata: Metadata = {
  title: { default: 'Real Estate — Find Your Dream Property', template: '%s | Real Estate' },
  description: 'Browse verified properties across Bangladesh.',
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <Navbar />
      <main className="min-h-[70vh]">{children}</main>
      <Footer />
      <FloatingWhatsApp />
    </Providers>
  );
}
