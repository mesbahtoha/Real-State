'use client';

import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Feedback';
import { SmartImage } from '@/components/ui/SmartImage';
import { useT } from '@/i18n/client';
import { apiErrorMessage } from '@/lib/axios';
import { cn } from '@/lib/utils';
import type { PaginationMeta } from '@/types/api';

export function AdminHeading({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  const t = useT();
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="display text-2xl sm:text-3xl">{t(title)}</h1>
        {description && <p className="mt-1 max-w-2xl text-ink-soft">{t(description)}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Panel({ title, description, children, className }: { title?: string; description?: string; children: ReactNode; className?: string }) {
  const t = useT();
  return (
    <section className={cn('rounded-lg border border-line bg-surface p-5 sm:p-6', className)}>
      {title && <h2 className="font-display text-lg font-semibold">{t(title)}</h2>}
      {description && <p className="mt-0.5 text-ink-soft">{t(description)}</p>}
      <div className={cn(title && 'mt-4')}>{children}</div>
    </section>
  );
}

/** Loading, failure and data states of a query, handled the same way on every admin screen. */
export function QueryView<T>({ query, children }: { query: UseQueryResult<T>; children: (data: T) => ReactNode }) {
  const t = useT();
  if (query.data !== undefined) return <>{children(query.data)}</>;
  if (query.isError) return <ErrorState message={apiErrorMessage(query.error)} onRetry={() => query.refetch()} />;
  return (
    <div role="status" className="space-y-2">
      <span className="sr-only">{t('Loading')}</span>
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="h-12" />
      ))}
    </div>
  );
}

/** A small picture for table rows. The row's text says what it is, so it needs no description. */
export function Thumb({ src }: { src?: string | null }) {
  return <span className="relative block h-12 w-16 shrink-0 overflow-hidden rounded bg-mist-deep">{src && <SmartImage src={src} alt="" fill sizes="64px" className="object-cover" />}</span>;
}

export interface Column<T> {
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
}

export function DataTable<T extends { id: string }>({
  label,
  rows,
  columns,
  actions,
  empty,
}: {
  label: string;
  rows: T[];
  columns: Column<T>[];
  actions?: (row: T) => ReactNode;
  empty: string;
}) {
  const t = useT();
  if (!rows.length) return <div className="rounded-lg border border-line bg-surface px-6 py-14 text-center text-ink-soft">{t(empty)}</div>;
  return (
    <div className="relative overflow-x-auto rounded-lg border border-line bg-surface" tabIndex={0} role="region" aria-label={t(label)}>
      <table className="w-full text-left">
        <thead className="border-b border-line text-sm text-ink-soft">
          <tr>
            {columns.map((c) => (
              <th key={c.header} scope="col" className={cn('whitespace-nowrap px-4 py-3 font-medium', c.className)}>
                {t(c.header)}
              </th>
            ))}
            {actions && (
              <th scope="col" className="px-4 py-3">
                <span className="sr-only">{t('Actions')}</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row.id} className="align-top hover:bg-mist/60">
              {columns.map((c) => (
                <td key={c.header} className={cn('px-4 py-3', c.className)}>
                  {c.render(row)}
                </td>
              ))}
              {actions && (
                <td className="px-4 py-2">
                  <div className="flex justify-end gap-1">{actions(row)}</div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pager({ meta, onChange }: { meta: PaginationMeta; onChange: (page: number) => void }) {
  const t = useT();
  if (meta.totalPages <= 1) return null;
  return (
    <nav aria-label={t('Pages')} className="mt-4 flex items-center justify-between gap-4">
      <Button variant="outline" size="sm" disabled={!meta.hasPreviousPage} onClick={() => onChange(meta.page - 1)}>
        {t('Previous')}
      </Button>
      <p className="text-ink-soft">
        {t(`Page ${meta.page} of ${meta.totalPages}`)}
      </p>
      <Button variant="outline" size="sm" disabled={!meta.hasNextPage} onClick={() => onChange(meta.page + 1)}>
        {t('Next')}
      </Button>
    </nav>
  );
}
