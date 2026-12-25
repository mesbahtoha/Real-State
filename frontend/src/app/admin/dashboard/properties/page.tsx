'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { propertyService } from '@/services/property.service';
import { DataTable, Pagination, ErrorState, ConfirmDialog } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { formatPrice, formatDate } from '@/lib/utils';
import { useDebounce } from '@/hooks/useDebounce';
import { toast } from 'sonner';
import { apiErrorMessage } from '@/lib/axios';

export default function AdminPropertiesPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search);
  const [confirm, setConfirm] = useState<{ id: string; title: string; action: 'delete' | 'publish' | 'archive' } | null>(null);

  const query = useQuery({
    queryKey: ['admin-properties', page, debounced],
    queryFn: () => propertyService.adminList({ page, limit: 12, search: debounced || undefined }),
    placeholderData: (p) => p,
  });

  const act = useMutation({
    mutationFn: async () => {
      if (!confirm) return;
      if (confirm.action === 'delete') await propertyService.remove(confirm.id);
      if (confirm.action === 'publish') await propertyService.publish(confirm.id);
      if (confirm.action === 'archive') await propertyService.archive(confirm.id);
    },
    onSuccess: () => {
      toast.success('Done');
      setConfirm(null);
      qc.invalidateQueries({ queryKey: ['admin-properties'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Properties</h1>
        <Link href="/admin/dashboard/properties/new"><Button>New Property</Button></Link>
      </div>
      <Input aria-label="Search properties" placeholder="Search…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      {query.isPending && <p className="text-sm text-slate-500" role="status">Loading…</p>}
      {query.isError && <ErrorState message="Unable to load properties." onRetry={() => query.refetch()} />}
      {query.data && (
        <>
          <DataTable
            rows={query.data.data}
            keyOf={(r) => r.id}
            emptyTitle="No properties yet"
            columns={[
              { header: 'ID', render: (r) => <span className="font-mono text-xs">{r.propertyId}</span> },
              { header: 'Title', render: (r) => <Link href={`/admin/dashboard/properties/${r.id}`} className="font-medium hover:text-primary">{r.title}</Link> },
              { header: 'Price', render: (r) => formatPrice(r.price) },
              { header: 'Status', render: (r) => <Badge className="bg-surface text-slate-600">{r.status}</Badge> },
              { header: 'Featured', render: (r) => (r.isFeatured ? 'Yes' : '—') },
              { header: 'Created', render: (r) => formatDate(r.createdAt) },
              {
                header: 'Actions',
                render: (r) => (
                  <div className="flex flex-wrap gap-1">
                    <Link href={`/admin/dashboard/properties/${r.id}/edit`} className="rounded-md border border-border px-2 py-1 text-xs hover:bg-surface">Edit</Link>
                    <button className="rounded-md border border-border px-2 py-1 text-xs hover:bg-surface" onClick={() => setConfirm({ id: r.id, title: r.title, action: 'publish' })}>Publish</button>
                    <button className="rounded-md border border-border px-2 py-1 text-xs hover:bg-surface" onClick={() => setConfirm({ id: r.id, title: r.title, action: 'archive' })}>Archive</button>
                    <button className="rounded-md border border-red-200 px-2 py-1 text-xs text-danger hover:bg-red-50" onClick={() => setConfirm({ id: r.id, title: r.title, action: 'delete' })}>Delete</button>
                  </div>
                ),
              },
            ]}
          />
          <Pagination page={query.data.meta.page} totalPages={query.data.meta.totalPages} onChange={setPage} />
        </>
      )}
      <ConfirmDialog
        open={!!confirm}
        onCancel={() => setConfirm(null)}
        onConfirm={() => act.mutate()}
        loading={act.isPending}
        title={confirm ? `${confirm.action[0].toUpperCase() + confirm.action.slice(1)} property` : ''}
        description={confirm ? `Are you sure you want to ${confirm.action} "${confirm.title}"?` : ''}
        confirmLabel={confirm?.action === 'delete' ? 'Delete' : 'Confirm'}
      />
    </div>
  );
}
