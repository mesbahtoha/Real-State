'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {
  LayoutDashboard, Building2, Tags, Shapes, Sparkles, Map, MapPin,
  Users, CalendarCheck, Globe, MessageSquareQuote, HelpCircle, Image as ImageIcon,
  Search, Settings, Activity, LogOut, Menu, X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/stores/ui.store';
import { useLogoutMutation } from '@/features/auth/useAuth';
import { toast } from 'sonner';

const GROUPS: Array<{ title: string; items: Array<{ label: string; href: string; icon: any }> }> = [
  { title: '', items: [{ label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard }] },
  {
    title: 'Properties',
    items: [
      { label: 'Properties', href: '/admin/dashboard/properties', icon: Building2 },
      { label: 'Categories', href: '/admin/dashboard/categories', icon: Tags },
      { label: 'Property Types', href: '/admin/dashboard/property-types', icon: Shapes },
      { label: 'Amenities', href: '/admin/dashboard/amenities', icon: Sparkles },
    ],
  },
  {
    title: 'Locations',
    items: [
      { label: 'Locations', href: '/admin/dashboard/locations', icon: Map },
      { label: 'Divisions', href: '/admin/dashboard/locations/divisions', icon: MapPin },
      { label: 'Districts', href: '/admin/dashboard/locations/districts', icon: MapPin },
      { label: 'Upazilas', href: '/admin/dashboard/locations/upazilas', icon: MapPin },
      { label: 'Areas', href: '/admin/dashboard/locations/areas', icon: MapPin },
    ],
  },
  {
    title: 'Business',
    items: [
      { label: 'Leads', href: '/admin/dashboard/leads', icon: Users },
      { label: 'Visit Requests', href: '/admin/dashboard/visit-requests', icon: CalendarCheck },
    ],
  },
  {
    title: 'Website',
    items: [
      { label: 'Homepage', href: '/admin/dashboard/homepage', icon: Globe },
      { label: 'Testimonials', href: '/admin/dashboard/testimonials', icon: MessageSquareQuote },
      { label: 'FAQs', href: '/admin/dashboard/faqs', icon: HelpCircle },
      { label: 'Media', href: '/admin/dashboard/media', icon: ImageIcon },
      { label: 'SEO', href: '/admin/dashboard/seo', icon: Search },
      { label: 'Settings', href: '/admin/dashboard/settings', icon: Settings },
    ],
  },
  {
    title: 'System',
    items: [{ label: 'Activity Logs', href: '/admin/dashboard/activity-logs', icon: Activity }],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { sidebarOpen } = useUiStore();
  return (
    <aside className={cn('hidden border-r border-border bg-white lg:block', sidebarOpen ? 'w-64' : 'w-16')} aria-label="Admin sidebar">
      <nav className="space-y-4 overflow-y-auto p-3">
        {GROUPS.map((g, gi) => (
          <div key={gi}>
            {g.title && sidebarOpen && <p className="px-2 text-xs font-semibold uppercase text-slate-400">{g.title}</p>}
            <ul className="space-y-1">
              {g.items.map((it) => {
                const active = pathname === it.href;
                const Icon = it.icon;
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn('flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium hover:bg-surface', active ? 'bg-primary/10 text-primary' : 'text-slate-600')}
                      title={it.label}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {sidebarOpen && it.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}

export function AdminMobileDrawer() {
  const pathname = usePathname();
  const { mobileMenuOpen, setMobileMenuOpen } = useUiStore();
  const close = () => setMobileMenuOpen(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mobileMenuOpen]);

  if (!mobileMenuOpen) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
      <div className="absolute inset-0 bg-black/50" onClick={close} aria-hidden="true" />
      <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <span className="font-bold text-primary">Admin Panel</span>
          <button aria-label="Close menu" onClick={close} className="rounded-lg p-2 hover:bg-surface">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-4 overflow-y-auto p-3" aria-label="Admin mobile navigation">
          {GROUPS.map((g, gi) => (
            <div key={gi}>
              {g.title && <p className="px-2 text-xs font-semibold uppercase text-slate-400">{g.title}</p>}
              <ul className="space-y-1">
                {g.items.map((it) => {
                  const active = pathname === it.href;
                  const Icon = it.icon;
                  return (
                    <li key={it.href}>
                      <Link
                        href={it.href}
                        onClick={close}
                        aria-current={active ? 'page' : undefined}
                        className={cn('flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium hover:bg-surface', active ? 'bg-primary/10 text-primary' : 'text-slate-600')}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {it.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}

export function AdminHeader() {
  const router = useRouter();
  const { toggleSidebar, setMobileMenuOpen, mobileMenuOpen } = useUiStore();
  const logout = useLogoutMutation();
  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-white px-4">
      <div className="flex items-center gap-2">
        <button aria-label="Toggle sidebar" onClick={toggleSidebar} className="hidden rounded-lg p-2 hover:bg-surface lg:block">
          <Menu className="h-5 w-5" />
        </button>
        <button aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="rounded-lg p-2 hover:bg-surface lg:hidden">
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <Link href="/admin/dashboard" className="font-bold text-primary">Admin Panel</Link>
      </div>
      <div className="flex items-center gap-2">
        <Link href="/" className="text-sm text-slate-500 hover:text-primary">View site</Link>
        <button
          aria-label="Logout"
          className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-surface"
          onClick={async () => {
            try {
              await logout.mutateAsync();
              toast.success('Logged out');
              router.push('/admin/login');
            } catch {
              toast.error('Logout failed');
            }
          }}
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </header>
  );
}
