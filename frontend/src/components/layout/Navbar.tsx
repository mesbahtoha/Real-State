'use client';

import { useState } from 'react';
import { Menu, Phone } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Link } from '@/components/ui/Link';
import { useSitePath } from '@/hooks/useSitePath';
import { useT } from '@/i18n/client';
import { NAV_ITEMS } from '@/lib/constants';
import { cn, formatPhone, phoneHref } from '@/lib/utils';
import { Logo } from './Logo';
import { LanguageLink, ThemeToggle } from './Preferences';

export function Navbar({ name, logoUrl, phone }: { name: string; logoUrl?: string | null; phone?: string | null }) {
  const t = useT();
  const pathname = useSitePath();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="page flex h-16 items-center justify-between gap-4 xl:gap-6">
        <Link href="/" aria-label={t('{name}, home', { name })} className="min-w-0">
          <Logo name={name} logoUrl={logoUrl} />
        </Link>
        <nav aria-label={t('Main')} className="hidden h-full items-center gap-5 lg:flex xl:gap-6">
          {NAV_ITEMS.map((it) => (
            <Link
              key={it.href}
              href={it.href}
              aria-current={isActive(it.href) ? 'page' : undefined}
              className={cn('flex h-full items-center whitespace-nowrap border-b-[3px] pt-[3px] font-medium', isActive(it.href) ? 'border-sun' : 'border-transparent text-ink-soft hover:text-ink')}
            >
              {t(it.label)}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1">
          {phone && (
            <a href={phoneHref(phone)} className="mr-2 hidden items-center gap-2 whitespace-nowrap font-semibold hover:text-pond xl:inline-flex">
              <Phone className="h-4 w-4" aria-hidden="true" /> {formatPhone(phone)}
            </a>
          )}
          <LanguageLink />
          <ThemeToggle />
          <button type="button" className="-mr-2 rounded-md p-2.5 hover:bg-mist-deep lg:hidden" aria-label={t('Open menu')} aria-expanded={open} onClick={() => setOpen(true)}>
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title="Menu" side="right">
        <nav aria-label={t('Menu')}>
          <ul>
            {NAV_ITEMS.map((it) => (
              <li key={it.href} className="border-b border-line last:border-0">
                <Link href={it.href} onClick={() => setOpen(false)} aria-current={pathname === it.href ? 'page' : undefined} className="display block py-3.5 text-2xl aria-[current=page]:text-pond">
                  {t(it.label)}
                </Link>
              </li>
            ))}
          </ul>
          {phone && (
            <a href={phoneHref(phone)} className="mt-6 inline-flex items-center gap-2 text-lg font-semibold">
              <Phone className="h-5 w-5" aria-hidden="true" /> {formatPhone(phone)}
            </a>
          )}
        </nav>
      </Dialog>
    </header>
  );
}
