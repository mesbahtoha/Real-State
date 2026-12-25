'use client';

import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  Activity, Building2, CalendarCheck, CircleHelp, ExternalLink, House, Image as ImageIcon, LayoutDashboard, LogOut,
  MapPin, Menu, MessageSquareQuote, Search, Settings, Shapes, Sparkles, Tags, Users, type LucideIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { LanguageButton, ThemeToggle } from '@/components/layout/Preferences';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Link } from '@/components/ui/Link';
import { useLogoutMutation, useSessionQuery } from '@/features/auth/useAuth';
import { useT } from '@/i18n/client';
import { apiErrorMessage } from '@/lib/axios';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/stores/ui.store';

const ROOT = '/admin/dashboard';

const GROUPS: Array<{ title?: string; items: Array<{ label: string; href: string; icon: LucideIcon }> }> = [
  {
    items: [
      { label: 'Overview', href: ROOT, icon: LayoutDashboard },
      { label: 'Inquiries', href: `${ROOT}/leads`, icon: Users },
      { label: 'Visit requests', href: `${ROOT}/visit-requests`, icon: CalendarCheck },
    ],
  },
  {
    title: 'Listings',
    items: [
      { label: 'Properties', href: `${ROOT}/properties`, icon: Building2 },
      { label: 'Categories', href: `${ROOT}/categories`, icon: Tags },
      { label: 'Property types', href: `${ROOT}/property-types`, icon: Shapes },
      { label: 'Amenities', href: `${ROOT}/amenities`, icon: Sparkles },
      { label: 'Locations', href: `${ROOT}/locations`, icon: MapPin },
    ],
  },
  {
    title: 'Website',
    items: [
      { label: 'Homepage', href: `${ROOT}/homepage`, icon: House },
      { label: 'Testimonials', href: `${ROOT}/testimonials`, icon: MessageSquareQuote },
      { label: 'FAQs', href: `${ROOT}/faqs`, icon: CircleHelp },
      { label: 'Media', href: `${ROOT}/media`, icon: ImageIcon },
      { label: 'Search engines', href: `${ROOT}/seo`, icon: Search },
      { label: 'Settings', href: `${ROOT}/settings`, icon: Settings },
      { label: 'Activity', href: `${ROOT}/activity-logs`, icon: Activity },
    ],
  },
];

function AdminNav({ compact, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  const t = useT();
  const pathname = usePathname();
  return (
    <nav aria-label={t('Admin')} className="space-y-5">
      {GROUPS.map((g, i) => (
        <div key={g.title ?? i}>
          {g.title && <p className={cn('mb-1 px-3 text-sm text-ink-soft', compact && 'sr-only')}>{t(g.title)}</p>}
          <ul className="space-y-0.5">
            {g.items.map(({ href, label, icon: Icon }) => {
              const active = href === ROOT ? pathname === ROOT : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    title={compact ? t(label) : undefined}
                    className={cn('flex items-center gap-3 rounded-md px-3 py-2 font-medium', active ? 'bg-ink text-surface' : 'hover:bg-mist-deep', compact && 'justify-center')}
                  >
                    <Icon className="h-[1.125rem] w-[1.125rem] shrink-0" aria-hidden="true" />
                    <span className={cn(compact && 'sr-only')}>{t(label)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AdminSidebar() {
  const open = useUiStore((s) => s.sidebarOpen);
  return (
    <aside className={cn('sticky top-14 hidden h-[calc(100dvh-3.5rem)] shrink-0 overflow-y-auto border-r border-line bg-surface p-3 lg:block', open ? 'w-60' : 'w-[4.5rem]')}>
      <AdminNav compact={!open} />
    </aside>
  );
}

export function AdminHeader() {
  const t = useT();
  const { sidebarOpen, toggleSidebar } = useUiStore();
  const [menu, setMenu] = useState(false);
  const logout = useLogoutMutation();
  const { data: admin } = useSessionQuery();
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-surface px-3 sm:px-4">
      <div className="flex items-center gap-1">
        <button type="button" aria-label={t(sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar')} onClick={toggleSidebar} className="hidden rounded-md p-2 hover:bg-mist-deep lg:block">
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" aria-label={t('Open menu')} aria-expanded={menu} onClick={() => setMenu(true)} className="rounded-md p-2 hover:bg-mist-deep lg:hidden">
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <Link href={ROOT} className="display px-2 text-lg">
          {t('Admin')}
        </Link>
      </div>
      <div className="flex items-center gap-1 sm:gap-2">
        {admin && <span className="hidden px-2 text-ink-soft md:inline">{admin.name}</span>}
        <LanguageButton />
        <ThemeToggle />
        <Link href="/" target="_blank" className="inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-semibold hover:bg-mist-deep">
          <ExternalLink className="h-4 w-4" aria-hidden="true" /> <span className="max-md:sr-only">{t('View site')}</span>
        </Link>
        <Button
          variant="outline"
          size="sm"
          loading={logout.isPending}
          onClick={() =>
            logout.mutate(undefined, {
              // A full load drops everything the signed-in admin had in memory.
              // eslint-disable-next-line @next/next/no-location-assign-relative-destination
              onSuccess: () => window.location.assign('/admin/login'),
              onError: (e) => toast.error(t(apiErrorMessage(e))),
            })
          }
        >
          <LogOut className="h-4 w-4" aria-hidden="true" /> <span className="max-sm:sr-only">{t('Sign out')}</span>
        </Button>
      </div>
      <Dialog open={menu} onClose={() => setMenu(false)} title="Admin" side="left">
        <AdminNav onNavigate={() => setMenu(false)} />
      </Dialog>
    </header>
  );
}
