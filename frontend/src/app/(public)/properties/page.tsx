'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { usePropertiesQuery } from '@/features/properties/useProperties';
import { PropertyGrid } from '@/components/property/PropertyCard';
import { PropertySearchBar, PropertyFilters } from '@/components/search/PropertySearch';
import { Skeleton } from '@/components/ui/Card';
import { ErrorState, EmptyState, Pagination } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

export default function PropertiesPage() {
  const sp = useSearchParams();
  const router = useRouter();
  const filters = Object.fromEntries(sp.entries());
  const query = usePropertiesQuery({ limit: '12', ...filters });

  const setPage = (p: number) => {
    const params = new URLSearchParams(sp.toString());
    params.set('page', String(p));
    router.replace(`?${params.toString()}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold">Properties</h1>
      <p className="mt-1 text-sm text-slate-500" aria-live="polite">
        {query.data ? `${query.data.meta.total} result${query.data.meta.total === 1 ? '' : 's'}` : 'Loading…'}
      </p>
      <div className="mt-4">
        <PropertySearchBar />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className="hidden lg:block">
          <PropertyFilters districts={[]} />
        </div>
        <div className="space-y-6">
          <details className="lg:hidden">
            <summary className="cursor-pointer rounded-lg border border-border bg-white px-4 py-2 text-sm font-medium">Filters</summary>
            <div className="mt-2"><PropertyFilters districts={[]} /></div>
          </details>
          {query.isPending && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading properties">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[4/3]" />
              ))}
            </div>
          )}
          {query.isError && <ErrorState message="Unable to load properties." onRetry={() => query.refetch()} />}
          {query.data && query.data.data.length === 0 && (
            <EmptyState title="No properties found" description="Try changing your filters." action={<Link href="/properties"><Button variant="outline">Clear filters</Button></Link>} />
          )}
          {query.data && query.data.data.length > 0 && <PropertyGrid properties={query.data.data} />}
          {query.data && (
            <Pagination page={query.data.meta.page} totalPages={query.data.meta.totalPages} onChange={setPage} />
          )}
        </div>
      </div>
    </div>
  );
}
