import Link from 'next/link';
import { NAV_ITEMS } from '@/lib/constants';
import type { SocialLink, WebsiteSettings } from '@/types/settings';
import { Logo } from './Logo';
import { formatPhone, phoneHref } from '@/lib/utils';

const SEARCHES = [
  { label: 'Homes for sale', href: '/properties?purpose=SALE' },
  { label: 'Homes for rent', href: '/properties?purpose=RENT' },
  { label: 'Space for lease', href: '/properties?purpose=LEASE' },
  { label: 'Lowest price first', href: '/properties?sort=price_asc' },
];

const linkClass = 'text-white/80 hover:text-white hover:underline underline-offset-4';

export function Footer({ name, settings, social }: { name: string; settings: Partial<WebsiteSettings>; social: SocialLink[] }) {
  return (
    <footer className="bg-ink text-white">
      <div className="page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr]">
        <div>
          <Logo name={name} logoUrl={settings.logoUrl} />
          {settings.siteDescription && <p className="mt-4 max-w-xs text-white/80">{settings.siteDescription}</p>}
        </div>
        <nav aria-label="Pages">
          <p className="font-semibold">Explore</p>
          <ul className="mt-3 space-y-2">
            {NAV_ITEMS.map((it) => (
              <li key={it.href}>
                <Link href={it.href} className={linkClass}>
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Common searches">
          <p className="font-semibold">Common searches</p>
          <ul className="mt-3 space-y-2">
            {SEARCHES.map((it) => (
              <li key={it.href}>
                <Link href={it.href} className={linkClass}>
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="font-semibold">Contact</p>
          <ul className="mt-3 space-y-2 text-white/80">
            {settings.phone && <li><a href={phoneHref(settings.phone)} className={linkClass}>{formatPhone(settings.phone)}</a></li>}
            {settings.email && <li><a href={`mailto:${settings.email}`} className={linkClass}>{settings.email}</a></li>}
            {settings.address && <li>{settings.address}</li>}
            {settings.openingHours && <li>{settings.openingHours}</li>}
          </ul>
          {!!social.length && (
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
              {social.map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className={`${linkClass} capitalize`}>
                    {s.platform}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="page">
        <p className="border-t border-white/15 py-5 text-sm text-white/70">
          © {new Date().getFullYear()} {name}
        </p>
      </div>
    </footer>
  );
}
