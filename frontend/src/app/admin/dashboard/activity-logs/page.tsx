'use client';

import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/analytics.service';
import { DataTable, ErrorState } from '@/components/ui/Feedback';
import { formatDate } from '@/lib/utils';

export default function ActivityLogsPage() {
  const query = useQuery({ queryKey: ['admin-activity'], queryFn: () => analyticsService.activityLogs({ limit: 50 }) });
  if (query.isPending) return <p className="text-sm text-slate-500" role="status">Loading…</p>;
  if (query.isError) return <ErrorState message="Unable to load activity logs." onRetry={() => query.refetch()} />;
  const rows = query.data?.data ?? [];
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Activity Logs</h1>
      <DataTable
        rows={rows}
        keyOf={(r: any) => r.id}
        emptyTitle="No activity yet"
        columns={[
          { header: 'Action', render: (r: any) => r.action },
          { header: 'Entity', render: (r: any) => `${r.entity ?? '—'}${r.entityId ? ` (${String(r.entityId).slice(0, 8)})` : ''}` },
          { header: 'Admin', render: (r: any) => r.admin?.email ?? '—' },
          { header: 'Date', render: (r: any) => formatDate(r.createdAt) },
        ]}
      />
    </div>
  );
}
