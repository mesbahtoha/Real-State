'use client';

import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AdminHeading, DataTable, Pager, QueryView, Thumb } from '@/components/admin/AdminKit';
import { Button, ButtonLink, buttonClass } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Link } from '@/components/ui/Link';
import { Select } from '@/components/ui/Select';
import { useDebounce } from '@/hooks/useDebounce';
import { useLang, useT } from '@/i18n/client';
import { localHref } from '@/i18n/core';
import { apiErrorMessage } from '@/lib/axios';
import { PURPOSE_LABELS, STATUS_LABELS, toOptions } from '@/lib/constants';
import { formatDate, formatPrice } from '@/lib/utils';
import { propertyService } from '@/services/property.service';
import type { Property } from '@/types/property';

const ROOT = '/admin/dashboard/properties';
const isPublic = (p: Property) => ['PUBLISHED', 'SOLD', 'RENTED'].includes(p.status);

export function PropertiesTable({ initialStatus }: { initialStatus: string }) {
  const t = useT();
  const lang = useLang();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [text, setText] = useState('');
  const [status, setStatus] = useState(initialStatus);
  const [deleting, setDeleting] = useState<Property | null>(null);
  const search = useDebounce(text.trim());
  const query = useQuery({
    queryKey: ['admin-properties', page, search, status],
    queryFn: () => propertyService.adminList({ page, limit: 20, search, status }),
    placeholderData: keepPreviousData,
  });
  const refresh = () => Promise.all([qc.invalidateQueries({ queryKey: ['admin-properties'] }), qc.invalidateQueries({ queryKey: ['dashboard'] })]);
  const onError = (e: unknown) => toast.error(t(apiErrorMessage(e)));

  const change = useMutation({
    mutationFn: ({ p, next }: { p: Property; next: string }) => propertyService.setStatus(p.id, next),
    onSuccess: (_, { next }) => {
      toast.success(t('Marked as {status}', { status: t(STATUS_LABELS[next as Property['status']]).toLowerCase() }));
      return refresh();
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (p: Property) => propertyService.remove(p.id),
    onSuccess: () => {
      toast.success(t('Deleted property'));
      if (query.data?.data.length === 1 && page > 1) setPage(page - 1);
      return refresh();
    },
    onError,
    onSettled: () => setDeleting(null),
  });

  return (
    <>
      <AdminHeading title="Properties">
        <ButtonLink href={`${ROOT}/new`}>
          <Plus className="h-4 w-4" aria-hidden="true" /> {t('Add property')}
        </ButtonLink>
      </AdminHeading>
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="min-w-60 flex-1">
          <Input
            type="search"
            aria-label="Search properties"
            placeholder="Title, address or property ID"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="w-44">
          <Select
            aria-label="Show status"
            placeholder="All statuses"
            options={toOptions(STATUS_LABELS)}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>
      <QueryView query={query}>
        {({ data, meta }) => (
          <>
            <DataTable
              label="Properties"
              rows={data}
              empty={search || status ? 'No properties match.' : 'No properties yet. Add your first one.'}
              columns={[
                {
                  header: 'Property',
                  className: 'min-w-64',
                  render: (p) => (
                    <div className="flex items-start gap-3">
                      <Thumb src={p.images?.[0]?.url} />
                      <div>
                        <Link href={`${ROOT}/${p.id}/edit`} className="link">
                          {p.title}
                        </Link>
                        <span className="block text-sm text-ink-soft">
                          {p.propertyId}
                          {p.isFeatured && t(', featured')}
                        </span>
                      </div>
                    </div>
                  ),
                },
                {
                  header: 'Price',
                  className: 'whitespace-nowrap',
                  render: (p) => (
                    <>
                      <span className="block font-semibold">{t(formatPrice(p.price, p.priceType))}</span>
                      <span className="text-sm text-ink-soft">{t(PURPOSE_LABELS[p.purpose])}</span>
                    </>
                  ),
                },
                { header: 'Views', render: (p) => t(String(p._count?.views ?? 0)) },
                { header: 'Added', className: 'whitespace-nowrap', render: (p) => formatDate(p.createdAt, lang) },
                {
                  header: 'Status',
                  render: (p) => (
                    <div className="w-36">
                      <Select aria-label={t('Status of {name}', { name: p.title })} options={toOptions(STATUS_LABELS)} value={p.status} disabled={change.isPending && change.variables.p.id === p.id} onChange={(e) => change.mutate({ p, next: e.target.value })} />
                    </div>
                  ),
                },
              ]}
              actions={(p) => (
                <>
                  {isPublic(p) && (
                    <a href={localHref(lang, `/properties/${p.slug}`)} target="_blank" rel="noopener" aria-label={t('View {name} on the site', { name: p.title })} title={t('View on the site')} className={buttonClass('ghost', 'sm')}>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                  <Button variant="ghost" size="sm" className="text-flame" aria-label={t('Delete {name}', { name: p.title })} title={t('Delete')} onClick={() => setDeleting(p)}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </>
              )}
            />
            <Pager meta={meta} onChange={setPage} />
          </>
        )}
      </QueryView>
      <ConfirmDialog
        open={!!deleting}
        danger
        title="Delete property"
        description={deleting ? t('Delete “{name}” and its photos? This cannot be undone. To take it off the site but keep it, set its status to Archived.', { name: deleting.title }) : ''}
        confirmLabel="Delete property"
        loading={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting)}
      />
    </>
  );
}
