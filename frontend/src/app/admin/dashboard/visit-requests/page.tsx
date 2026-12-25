'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { visitService } from '@/services/lead.service';
import { VISIT_STATUSES } from '@/lib/constants';
import { apiErrorMessage } from '@/lib/axios';
import { DataTable, Pagination, ErrorState } from '@/components/ui/Feedback';
import { Select } from '@/components/ui/Select';
import { formatDate } from '@/lib/utils';

export default function AdminVisitsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const query = useQuery({
    queryKey: ['admin-visits', page, status],
    queryFn: () => visitService.adminList({ page, limit: 12, status: status || undefined }),
    placeholderData: (p) => p,
  });
  const setS = useMutation({
    mutationFn: ({ id, s }: { id: string; s: string }) => visitService.setStatus(id, s),
    onSuccess: () => {
      toast.success('Status updated');
      qc.invalidateQueries({ queryKey: ['admin-visits'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: (id: string) => visitService.remove(id),
    onSuccess: () => {
      toast.success('Deleted');
      qc.invalidateQueries({ queryKey: ['admin-visits'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Visit Requests</h1>
      <div className="max-w-xs">
        <Select aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} placeholder="All statuses" options={VISIT_STATUSES.map((s) => ({ label: s, value: s }))} />
      </div>
      {query.isPending && <p className="text-sm text-slate-500" role="status">Loading…</p>}
      {query.isError && <ErrorState message="Unable to load visit requests." onRetry={() => query.refetch()} />}
      {query.data && (
        <>
          <DataTable
            rows={query.data.data}
            keyOf={(r) => r.id}
            emptyTitle="No visit requests yet"
            columns={[
              { header: 'Name', render: (r) => <span className="font-medium">{r.name}</span> },
              { header: 'Phone', render: (r) => <a href={`tel:${r.phone}`} className="text-primary">{r.phone}</a> },
              { header: 'Property', render: (r) => r.property?.title ?? '—' },
              { header: 'Preferred', render: (r) => `${r.preferredDate ? formatDate(r.preferredDate) : '—'} ${r.preferredTime ?? ''}` },
              {
                header: 'Status',
                render: (r) => (
                  <select aria-label={`Status for ${r.name}`} value={r.status} onChange={(e) => setS.mutate({ id: r.id, s: e.target.value })} className="rounded-md border border-border bg-white px-2 py-1 text-xs">
                    {VISIT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                ),
              },
              { header: 'Actions', render: (r) => <button className="rounded-md border border-red-200 px-2 py-1 text-xs text-danger" onClick={() => { if (confirm('Delete?')) remove.mutate(r.id); }}>Delete</button> },
            ]}
          />
          <Pagination page={query.data.meta.page} totalPages={query.data.meta.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
