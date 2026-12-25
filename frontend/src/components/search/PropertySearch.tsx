'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { SORT_OPTIONS } from '@/lib/constants';
import { useDebounce } from '@/hooks/useDebounce';
import { useEffect } from 'react';
import { useCategoriesQuery } from '@/features/categories/useCategories';
import { useDivisionsQuery } from '@/features/locations/useLocations';

export function PropertySearchBar({ baseParams }: { baseParams?: Record<string, string> }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [search, setSearch] = useState(sp.get('search') ?? '');
  const debounced = useDebounce(search, 400);

  useEffect(() => {
    const params = new URLSearchParams(sp.toString());
    if (debounced) params.set('search', debounced);
    else params.delete('search');
    params.set('page', '1');
    router.replace(`?${params.toString()}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <div className="flex-1">
        <label htmlFor="property-search" className="sr-only">Search properties</label>
        <Input id="property-search" placeholder="Search title, location, ID…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <SortSelect />
    </div>
  );
}

export function SortSelect() {
  const router = useRouter();
  const sp = useSearchParams();
  return (
    <Select
      aria-label="Sort properties"
      value={sp.get('sort') ?? 'newest'}
      onChange={(e) => {
        const params = new URLSearchParams(sp.toString());
        params.set('sort', e.target.value);
        params.set('page', '1');
        router.replace(`?${params.toString()}`);
      }}
      options={SORT_OPTIONS.map((o) => ({ label: o.label, value: o.value }))}
    />
  );
}

export function PropertyFilters({ districts }: { districts: Array<{ label: string; value: string }> }) {
  const router = useRouter();
  const sp = useSearchParams();
  const { data: categories } = useCategoriesQuery();
  const { data: divisions } = useDivisionsQuery();
  const set = (key: string, value: string) => {
    const params = new URLSearchParams(sp.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.set('page', '1');
    router.replace(`?${params.toString()}`);
  };
  const clear = () => router.replace('/properties');
  const hasActive = ['purpose', 'category', 'district', 'minPrice', 'maxPrice', 'bedrooms'].some((k) => sp.get(k));

  return (
    <div className="space-y-3 rounded-xl border border-border bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Filters</h2>
        {hasActive && (
          <button onClick={clear} className="text-sm text-primary hover:underline">
            Clear all
          </button>
        )}
      </div>
      <Select label="Purpose" value={sp.get('purpose') ?? ''} placeholder="All purposes" onChange={(e) => set('purpose', e.target.value)} options={[{ label: 'Sale', value: 'SALE' }, { label: 'Rent', value: 'RENT' }, { label: 'Lease', value: 'LEASE' }]} />
      <Select label="Category" value={sp.get('category') ?? ''} placeholder="All categories" onChange={(e) => set('category', e.target.value)} options={(categories ?? []).map((c) => ({ label: c.name, value: c.slug }))} />
      <Select label="Division" value={sp.get('division') ?? ''} placeholder="All divisions" onChange={(e) => set('division', e.target.value)} options={(divisions ?? []).map((d) => ({ label: d.name, value: d.slug }))} />
      <div className="grid grid-cols-2 gap-2">
        <Input label="Min price" inputMode="numeric" value={sp.get('minPrice') ?? ''} onChange={(e) => set('minPrice', e.target.value)} />
        <Input label="Max price" inputMode="numeric" value={sp.get('maxPrice') ?? ''} onChange={(e) => set('maxPrice', e.target.value)} />
      </div>
      <Select label="Bedrooms" value={sp.get('bedrooms') ?? ''} placeholder="Any" onChange={(e) => set('bedrooms', e.target.value)} options={['1', '2', '3', '4', '5'].map((n) => ({ label: `${n}+`, value: n }))} />
    </div>
  );
}

export function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState({ location: '', purpose: '', maxPrice: '' });
  return (
    <form
      className="grid grid-cols-1 gap-2 rounded-xl bg-white p-3 shadow-lg sm:grid-cols-4"
      role="search"
      aria-label="Property search"
      onSubmit={(e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (q.location) params.set('search', q.location);
        if (q.purpose) params.set('purpose', q.purpose);
        if (q.maxPrice) params.set('maxPrice', q.maxPrice);
        router.push(`/properties?${params.toString()}`);
      }}
    >
      <Input aria-label="Location" placeholder="Location" value={q.location} onChange={(e) => setQ({ ...q, location: e.target.value })} />
      <Select aria-label="Purpose" value={q.purpose} onChange={(e) => setQ({ ...q, purpose: e.target.value })} placeholder="Purpose" options={[{ label: 'Buy', value: 'SALE' }, { label: 'Rent', value: 'RENT' }, { label: 'Lease', value: 'LEASE' }]} />
      <Input aria-label="Max price" placeholder="Max price" inputMode="numeric" value={q.maxPrice} onChange={(e) => setQ({ ...q, maxPrice: e.target.value })} />
      <Button type="submit">Search</Button>
    </form>
  );
}
