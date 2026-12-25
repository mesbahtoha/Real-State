'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, Phone } from 'lucide-react';
import { NAV_ITEMS } from '@/lib/constants';
import { useUiStore } from '@/stores/ui.store';
import { usePublicSettingsQuery } from '@/features/settings/useSettings';

export function Navbar() {
  const { mobileMenuOpen, setMobileMenuOpen } = useUiStore();
  const { data: settings } = usePublicSettingsQuery();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-bold text-primary" aria-label="Home">
          {settings?.siteName ?? 'Real Estate'}
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((it) => (
            <Link key={it.href} href={it.href} className="text-sm font-medium text-slate-600 hover:text-primary">
              {it.label}
            </Link>
          ))}
          {settings?.phone && (
            <a href={`tel:${settings.phone}`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
              <Phone className="h-4 w-4" /> {settings.phone}
            </a>
          )}
        </nav>
        <button className="rounded-lg p-2 hover:bg-surface md:hidden" aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {mobileMenuOpen && (
        <nav aria-label="Mobile navigation" className="border-t border-border bg-white px-4 py-3 md:hidden">
          <ul className="space-y-1">
            {NAV_ITEMS.map((it) => (
              <li key={it.href}>
                <Link href={it.href} onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-surface">
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  const { data: settings } = usePublicSettingsQuery();
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-4">
        <div>
          <p className="font-bold">{settings?.siteName ?? 'Real Estate'}</p>
          <p className="mt-2 text-sm text-slate-500">{settings?.siteDescription ?? 'Find your dream property.'}</p>
        </div>
        <nav aria-label="Explore">
          <p className="text-sm font-semibold">Explore</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            {NAV_ITEMS.slice(1).map((it) => (
              <li key={it.href}><Link href={it.href} className="hover:text-primary">{it.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="text-sm font-semibold">Contact</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            {settings?.phone && <li><a href={`tel:${settings.phone}`}>{settings.phone}</a></li>}
            {settings?.email && <li><a href={`mailto:${settings.email}`}>{settings.email}</a></li>}
            {settings?.address && <li>{settings.address}</li>}
            {settings?.openingHours && <li>{settings.openingHours}</li>}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Top searches</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            <li><Link href="/properties?purpose=SALE" className="hover:text-primary">Properties for sale</Link></li>
            <li><Link href="/properties?purpose=RENT" className="hover:text-primary">Properties for rent</Link></li>
            <li><Link href="/locations" className="hover:text-primary">Browse locations</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {settings?.siteName ?? 'Real Estate'}. All rights reserved.
      </div>
    </footer>
  );
}

export function FloatingWhatsApp() {
  const { data: settings } = usePublicSettingsQuery();
  const [clicked, setClicked] = useState(false);
  if (!settings?.whatsappNumber) return null;
  return (
    <a
      href={`https://wa.me/${String(settings.whatsappNumber).replace(/\D/g, '')}?text=${encodeURIComponent('Hello, I am looking for a property.')}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      onClick={() => setClicked(true)}
      className="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lg hover:bg-[#1eb85a]"
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5s.8 1.9.8 2c.1.1.1.3 0 .5-.3.6-.6.8-.4 1.1.7 1.2 1.6 2 2.8 2.6.3.2.5.1.7-.1l.8-.9c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.4 0 .1 0 .4-.4 1.4Z" /></svg>
    </a>
  );
}
