import type { ReactNode } from 'react';
import { PropertyGrid } from '@/components/property/PropertyCard';
import { ButtonLink } from '@/components/ui/Button';
import { Breadcrumb, EmptyState } from '@/components/ui/Feedback';
import { PageLinks } from '@/components/ui/Pagination';
import { getT } from '@/i18n/server';
import { plural } from '@/lib/utils';
import type { PaginatedResponse } from '@/types/api';
import type { Property } from '@/types/property';

/** Shared layout for pages that list one category or one district. */
export async function ListingPage({
  crumbs,
  title,
  intro,
  result: { data, meta },
  basePath,
  filterHref,
  empty,
  children,
}: {
  crumbs: Array<{ label: string; href?: string }>;
  title: string;
  intro?: string | null;
  result: PaginatedResponse<Property>;
  basePath: string;
  filterHref: string;
  empty: string;
  children?: ReactNode;
}) {
  const t = await getT();
  return (
    <>
      <header className="bg-mist">
        <div className="page py-8 sm:py-10">
          <Breadcrumb label={t('Breadcrumb')} items={[{ label: t('Home'), href: '/' }, ...crumbs]} />
          <h1 className="display mt-4 text-title">{title}</h1>
          {intro && <p className="mt-2 max-w-2xl text-lg text-ink-soft">{intro}</p>}
          {children}
        </div>
      </header>
      <div className="page py-10">
        <h2 className="sr-only">{t('Listings')}</h2>
        {data.length ? (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-lg font-semibold">{t(plural(meta.total, 'property', 'properties'))}</p>
              <ButtonLink href={filterHref} variant="outline" size="sm">
                {t('Filter by price and size')}
              </ButtonLink>
            </div>
            <div className="space-y-12">
              <PropertyGrid properties={data} />
              <PageLinks page={meta.page} totalPages={meta.totalPages} hrefFor={(n) => (n > 1 ? `${basePath}?page=${n}` : basePath)} />
            </div>
          </>
        ) : (
          <EmptyState title={empty} description={t('Tell us what you need and we will call you when one is listed.')} action={<ButtonLink href="/contact">{t('Tell us what you need')}</ButtonLink>} />
        )}
      </div>
    </>
  );
}
