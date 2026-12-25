import type { Metadata } from 'next';
import { PropertyGrid } from '@/components/property/PropertyCard';
import { FILTER_KEYS } from '@/components/search/options';
import { ActiveFilters, FilterPanel, Results, SearchBar, SearchProvider, SortSelect } from '@/components/search/PropertyFilters';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { PageLinks } from '@/components/ui/Pagination';
import { getT } from '@/i18n/server';
import { SORT_OPTIONS } from '@/lib/constants';
import { pageMetadata } from '@/lib/metadata';
import { first, getCategories, getLocationTree, getProperties, getPropertyTypes, pageNumber } from '@/lib/server-api';
import { plural } from '@/lib/utils';

type Search = Record<string, string | string[] | undefined>;

export const generateMetadata = (): Promise<Metadata> =>
  pageMetadata('properties', '/properties', {
    title: 'Properties for sale and rent',
    description: 'Filter listings by price, size, bedrooms and location to find a property that fits.',
  });

const NUMERIC = new Set(['minPrice', 'maxPrice', 'minArea', 'maxArea', 'bedrooms', 'bathrooms']);
const CHOICES: Record<string, string[]> = { purpose: ['SALE', 'RENT', 'LEASE'], status: ['PUBLISHED', 'SOLD', 'RENTED'], featured: ['true'] };

/** Keeps only values the API accepts, so an edited or outdated link still shows results. */
function cleanQuery(search: Search): URLSearchParams {
  const query = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = first(search[key])?.trim().slice(0, 200);
    if (!value) continue;
    if (NUMERIC.has(key) && !/^\d{1,13}$/.test(value)) continue;
    if (CHOICES[key] && !CHOICES[key].includes(value)) continue;
    query.set(key, value);
  }
  const sort = first(search.sort);
  if (SORT_OPTIONS.some((o) => o.value === sort)) query.set('sort', sort!);
  return query;
}

export default async function PropertiesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const t = await getT();
  const search = await searchParams;
  const query = cleanQuery(search);
  const hrefFor = (page: number) => {
    const params = new URLSearchParams(query);
    if (page > 1) params.set('page', String(page));
    return params.size ? `/properties?${params}` : '/properties';
  };

  const apiQuery = new URLSearchParams(query);
  apiQuery.set('page', String(pageNumber(search)));
  apiQuery.set('limit', '12');
  const [result, categories, types, divisions] = await Promise.all([getProperties(apiQuery), getCategories(), getPropertyTypes(), getLocationTree()]);
  const { data, meta } = result;
  const options = { categories, types, divisions };

  return (
    <SearchProvider>
      <div className="bg-mist">
        <div className="page py-8 sm:py-10">
          <h1 className="display mb-5 text-title">{t('Properties')}</h1>
          <SearchBar />
        </div>
      </div>
      <div className="page grid gap-x-10 gap-y-6 py-8 lg:grid-cols-[17rem_1fr]">
        <FilterPanel {...options} total={meta.total} />
        <Results>
          <h2 className="sr-only">{t('Results')}</h2>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-lg font-semibold" role="status">
              {t(plural(meta.total, 'property', 'properties'))}
            </p>
            <SortSelect />
          </div>
          <div className="mb-6 empty:hidden">
            <ActiveFilters {...options} />
          </div>
          {data.length ? (
            <div className="space-y-12">
              <PropertyGrid properties={data} className="lg:grid-cols-2 xl:grid-cols-3" />
              <PageLinks page={meta.page} totalPages={meta.totalPages} hrefFor={hrefFor} />
            </div>
          ) : meta.total > 0 ? (
            <EmptyState title={t('That page does not exist')} action={<ButtonLink href={hrefFor(1)}>{t('Go to the first page')}</ButtonLink>} />
          ) : query.size ? (
            <EmptyState title={t('Nothing matches all of these filters')} description={t('Remove one of them, or widen the price or size.')} action={<ButtonLink href="/properties">{t('Clear all filters')}</ButtonLink>} />
          ) : (
            <EmptyState title={t('The first listings are on their way')} description={t('Tell us what you are looking for and we will call you when something fits.')} action={<ButtonLink href="/contact">{t('Tell us what you need')}</ButtonLink>} />
          )}
        </Results>
      </div>
    </SearchProvider>
  );
}
