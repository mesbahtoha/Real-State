'use client';

import { useState, type ReactNode } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { Link } from '@/components/ui/Link';
import { Select } from '@/components/ui/Select';
import { useLang, useT } from '@/i18n/client';
import { apiErrorMessage } from '@/lib/axios';
import { toOptions } from '@/lib/constants';
import { formatDateTime, phoneHref } from '@/lib/utils';
import type { PaginatedResponse } from '@/types/api';
import { AdminHeading, DataTable, Pager, QueryView } from './AdminKit';

interface Request {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  message?: string | null;
  status: string;
  createdAt: string;
  property?: { id: string; propertyId: string; title: string; slug: string } | null;
}

/** Inquiries and visit requests differ by one column; everything else about handling them is the same. */
export function RequestsPage<T extends Request>({
  title,
  description,
  noun,
  queryKey,
  service,
  statuses,
  extra,
}: {
  title: string;
  description: string;
  noun: string;
  queryKey: string;
  service: {
    adminList: (params: Record<string, unknown>) => Promise<PaginatedResponse<T>>;
    setStatus: (id: string, status: string) => Promise<void>;
    remove: (id: string) => Promise<void>;
  };
  statuses: Record<string, string>;
  extra: { header: string; render: (row: T) => ReactNode };
}) {
  const t = useT();
  const lang = useLang();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [deleting, setDeleting] = useState<T | null>(null);
  const query = useQuery({
    queryKey: [queryKey, page, status],
    queryFn: () => service.adminList({ page, limit: 20, status }),
    placeholderData: keepPreviousData,
  });
  const refresh = () => Promise.all([qc.invalidateQueries({ queryKey: [queryKey] }), qc.invalidateQueries({ queryKey: ['dashboard'] })]);
  const onError = (e: unknown) => toast.error(t(apiErrorMessage(e)));
  const change = useMutation({
    mutationFn: ({ row, next }: { row: T; next: string }) => service.setStatus(row.id, next),
    onSuccess: (_, { row, next }) => {
      toast.success(t('{name} marked as {status}', { name: row.name, status: t(statuses[next]).toLowerCase() }));
      return refresh();
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (row: T) => service.remove(row.id),
    onSuccess: () => {
      toast.success(t('Deleted {noun}', { noun: t(noun) }));
      // The last row of the last page may be gone now.
      if (query.data?.data.length === 1 && page > 1) setPage(page - 1);
      return refresh();
    },
    onError,
    onSettled: () => setDeleting(null),
  });

  return (
    <>
      <AdminHeading title={title} description={description}>
        <div className="w-48">
          <Select
            aria-label="Show status"
            placeholder="All statuses"
            options={toOptions(statuses)}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </AdminHeading>
      <QueryView query={query}>
        {({ data, meta }) => (
          <>
            <DataTable
              label={title}
              rows={data}
              empty={status ? 'Nothing with this status.' : 'Nothing yet. New requests from the site appear here.'}
              columns={[
                {
                  header: 'From',
                  render: (r) => (
                    <>
                      <span className="block font-semibold">{r.name}</span>
                      <a href={phoneHref(r.phone)} className="link block whitespace-nowrap">
                        {r.phone}
                      </a>
                      {r.email && (
                        <a href={`mailto:${r.email}`} className="link block">
                          {r.email}
                        </a>
                      )}
                    </>
                  ),
                },
                {
                  header: 'Regarding',
                  className: 'min-w-60',
                  render: (r) => (
                    <>
                      {r.property ? (
                        <Link href={`/admin/dashboard/properties/${r.property.id}/edit`} className="link">
                          {r.property.title}
                        </Link>
                      ) : (
                        <span className="text-ink-soft">{t('General question')}</span>
                      )}
                      {r.message && <p className="mt-1 max-w-md whitespace-pre-line break-words">{r.message}</p>}
                    </>
                  ),
                },
                extra,
                { header: 'Received', className: 'whitespace-nowrap', render: (r) => formatDateTime(r.createdAt, lang) },
                {
                  header: 'Status',
                  render: (r) => (
                    <div className="w-36">
                      <Select aria-label={t('Status for {name}', { name: r.name })} options={toOptions(statuses)} value={r.status} disabled={change.isPending && change.variables.row.id === r.id} onChange={(e) => change.mutate({ row: r, next: e.target.value })} />
                    </div>
                  ),
                },
              ]}
              actions={(r) => (
                <Button variant="ghost" size="sm" className="text-flame" onClick={() => setDeleting(r)} aria-label={t('Delete {noun} from {name}', { noun: t(noun), name: r.name })}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
            />
            <Pager meta={meta} onChange={setPage} />
          </>
        )}
      </QueryView>
      <ConfirmDialog
        open={!!deleting}
        danger
        title={t('Delete {noun}', { noun: t(noun) })}
        description={deleting ? t('Delete the {noun} from {name}? Their phone number will be lost.', { noun: t(noun), name: deleting.name }) : ''}
        confirmLabel={t('Delete {noun}', { noun: t(noun) })}
        loading={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting)}
      />
    </>
  );
}
