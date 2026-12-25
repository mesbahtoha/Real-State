'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { createContext, useContext, useState, useTransition, type ReactNode } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useT } from '@/i18n/client';
import { PURPOSE_LABELS, SORT_OPTIONS, toOptions } from '@/lib/constants';
import { cn, formatPrice, plural } from '@/lib/utils';
import { latinDigits } from '@/schemas/fields';
import type { District, Division } from '@/types/location';
import type { Category, PropertyType } from '@/types/property';
import { FILTER_KEYS } from './options';

type Changes = Record<string, string | null>;
const SearchContext = createContext<{ params: URLSearchParams; pending: boolean; update: (c: Changes) => void } | null>(null);

function useSearch() {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error('useSearch needs SearchProvider');
  return ctx;
}

/** The address bar is the single source of truth, so every search can be shared and Back works. */
export function SearchProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const update = (changes: Changes) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete('page');
    if (next.toString() === params.toString()) return;
    start(() => router.push(next.size ? `${pathname}?${next}` : pathname, { scroll: false }));
  };
  return <SearchContext.Provider value={{ params: new URLSearchParams(params), pending, update }}>{children}</SearchContext.Provider>;
}

export function Results({ children }: { children: ReactNode }) {
  const { pending } = useSearch();
  return (
    <div aria-busy={pending} className={cn('transition-opacity', pending && 'opacity-45')}>
      {children}
    </div>
  );
}

export function SearchBar() {
  const t = useT();
  const { params, update } = useSearch();
  const search = params.get('search') ?? '';
  return (
    <form
      role="search"
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        update({ search: latinDigits(String(new FormData(e.currentTarget).get('search') ?? '').trim()) });
      }}
    >
      <div className="flex-1">
        <Input key={search} name="search" type="search" aria-label="Search by area, title or property ID" placeholder="Area, title or property ID" defaultValue={search} className="h-12" />
      </div>
      <Button type="submit" variant="dark" className="h-12">
        <Search className="h-5 w-5" aria-hidden="true" />
        <span className="max-sm:sr-only">{t('Search')}</span>
      </Button>
    </form>
  );
}

export function SortSelect() {
  const { params, update } = useSearch();
  return (
    <div className="w-52">
      <Select aria-label="Sort by" value={params.get('sort') ?? 'newest'} options={SORT_OPTIONS} onChange={(e) => update({ sort: e.target.value === 'newest' ? null : e.target.value })} />
    </div>
  );
}

/** Commits on Enter or when leaving the field, not on every key press. */
function NumberFilter({ name, label, placeholder }: { name: string; label: string; placeholder: string }) {
  const { params, update } = useSearch();
  const value = params.get(name) ?? '';
  const commit = (el: HTMLInputElement) => update({ [name]: latinDigits(el.value).replace(/\D/g, '') });
  return (
    <Input
      key={value}
      label={label}
      placeholder={placeholder}
      inputMode="numeric"
      defaultValue={value}
      onBlur={(e) => commit(e.currentTarget)}
      onKeyDown={(e) => e.key === 'Enter' && commit(e.currentTarget)}
    />
  );
}

interface FilterData {
  categories: Category[];
  types: PropertyType[];
  divisions: Array<Division & { districts: District[] }>;
}

function FilterFields({ categories, types, divisions }: FilterData) {
  const t = useT();
  const { params, update } = useSearch();
  const get = (k: string) => params.get(k) ?? '';
  const districts = divisions.find((d) => d.slug === get('division'))?.districts ?? divisions.flatMap((d) => d.districts);
  const bySlug = (rows: Array<{ name: string; slug: string }>) => rows.map((r) => ({ label: r.name, value: r.slug }));
  return (
    <div className="space-y-5">
      <Select label="Purpose" placeholder="Sale, rent or lease" value={get('purpose')} options={toOptions(PURPOSE_LABELS)} onChange={(e) => update({ purpose: e.target.value })} />
      <Select label="Category" placeholder="All categories" value={get('category')} options={bySlug(categories)} onChange={(e) => update({ category: e.target.value })} />
      <Select label="Type" placeholder="All types" value={get('propertyType')} options={bySlug(types)} onChange={(e) => update({ propertyType: e.target.value })} />
      <Select label="Division" placeholder="All Bangladesh" value={get('division')} options={bySlug(divisions)} onChange={(e) => update({ division: e.target.value, district: null, upazila: null, area: null })} />
      <Select label="District" placeholder="All districts" value={get('district')} options={bySlug(districts)} onChange={(e) => update({ district: e.target.value, upazila: null, area: null })} />
      <div className="grid grid-cols-2 gap-3">
        <NumberFilter name="minPrice" label="Lowest price" placeholder="৳ 0" />
        <NumberFilter name="maxPrice" label="Highest price" placeholder="No limit" />
        <NumberFilter name="minArea" label="Smallest size" placeholder="sq ft" />
        <NumberFilter name="maxArea" label="Largest size" placeholder="sq ft" />
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">{t('Bedrooms')}</legend>
        <div className="flex gap-1.5">
          {['', '1', '2', '3', '4', '5'].map((n) => (
            <button key={n} type="button" aria-pressed={get('bedrooms') === n} onClick={() => update({ bedrooms: n })} className={cn('h-10 flex-1 rounded-md border text-sm font-semibold', get('bedrooms') === n ? 'border-ink bg-ink text-surface' : 'border-ink/25 bg-surface hover:border-ink')}>
              {t(n ? `${n}+` : 'Any')}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function FilterPanel(props: FilterData & { total: number }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <aside aria-label={t('Filters')} className="hidden lg:block">
        <FilterFields {...props} />
      </aside>
      <Button variant="outline" className="lg:hidden" onClick={() => setOpen(true)}>
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> {t('Filters')}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Filters"
        side="right"
        footer={
          <Button className="w-full" onClick={() => setOpen(false)}>
            {t('Show {properties}', { properties: t(plural(props.total, 'property', 'properties')) })}
          </Button>
        }
      >
        <FilterFields {...props} />
      </Dialog>
    </>
  );
}

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** What is being filtered, each removable on its own. */
export function ActiveFilters({ categories, types, divisions }: FilterData) {
  const t = useT();
  const { params, update } = useSearch();
  const name = (rows: Array<{ name: string; slug: string }>, slug: string) => t(rows.find((r) => r.slug === slug)?.name ?? slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()));
  const text: Record<(typeof FILTER_KEYS)[number], (v: string) => string> = {
    search: (v) => `“${v}”`,
    purpose: (v) => t(PURPOSE_LABELS[v as keyof typeof PURPOSE_LABELS] ?? v),
    category: (v) => name(categories, v),
    propertyType: (v) => name(types, v),
    division: (v) => t('{name} division', { name: name(divisions, v) }),
    district: (v) => name(divisions.flatMap((d) => d.districts), v),
    upazila: (v) => name([], v),
    area: (v) => name([], v),
    minPrice: (v) => t('From {amount}', { amount: t(formatPrice(v)) }),
    maxPrice: (v) => t('Up to {amount}', { amount: t(formatPrice(v)) }),
    minArea: (v) => t('From {amount}', { amount: t(`${v} sq ft`) }),
    maxArea: (v) => t('Up to {amount}', { amount: t(`${v} sq ft`) }),
    bedrooms: (v) => t(`${v}+ bedrooms`),
    bathrooms: (v) => t(`${v}+ bathrooms`),
    featured: () => t('Featured'),
    status: (v) => t(sentence(v.toLowerCase())),
  };
  const active = FILTER_KEYS.flatMap((k) => (params.get(k) ? [{ key: k, label: text[k](params.get(k)!) }] : []));
  if (!active.length) return null;
  return (
    <ul aria-label={t('Active filters')} className="flex flex-wrap items-center gap-2">
      {active.map((f) => (
        <li key={f.key}>
          <button type="button" onClick={() => update({ [f.key]: null })} className="inline-flex items-center gap-1.5 rounded bg-pond-light px-2.5 py-1 text-sm font-medium hover:bg-pine hover:text-white">
            {f.label}
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">{t('(remove filter)')}</span>
          </button>
        </li>
      ))}
      <li>
        <button type="button" onClick={() => update(Object.fromEntries(FILTER_KEYS.map((k) => [k, null])))} className="link text-sm">
          {t('Clear all')}
        </button>
      </li>
    </ul>
  );
}
