'use client';

import { useDashboardQuery, useAnalyticsOverviewQuery } from '@/features/analytics/useDashboard';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/Feedback';

export default function DashboardPage() {
  const dash = useDashboardQuery();
  const overview = useAnalyticsOverviewQuery();

  if (dash.isPending) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading dashboard">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }
  if (dash.isError) return <ErrorState message="Unable to load dashboard." onRetry={() => dash.refetch()} />;
  const d = dash.data as any;

  const cards: Array<{ label: string; value: number | string }> = [
    { label: 'Total Properties', value: d.properties.total },
    { label: 'Published', value: d.properties.published },
    { label: 'Draft', value: d.properties.draft },
    { label: 'Sold', value: d.properties.sold },
    { label: 'Rented', value: d.properties.rented },
    { label: 'Featured', value: d.properties.featured },
    { label: 'Total Leads', value: d.leads.total },
    { label: 'New Leads', value: d.leads.new },
    { label: 'Pending Visits', value: d.visitRequests.pending },
    { label: 'Confirmed Visits', value: d.visitRequests.confirmed },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {cards.map((c) => (
          <Card key={c.label} className="p-4">
            <p className="text-xs text-slate-500">{c.label}</p>
            <p className="mt-1 text-2xl font-bold">{c.value}</p>
          </Card>
        ))}
      </div>
      {overview.data && (
        <Card className="p-4">
          <h2 className="font-semibold">Overview</h2>
          <dl className="mt-2 grid grid-cols-2 gap-2 text-sm md:grid-cols-3">
            <div><dt className="text-slate-500">Published properties</dt><dd className="font-bold">{overview.data.publishedProperties}</dd></div>
            <div><dt className="text-slate-500">Total leads</dt><dd className="font-bold">{overview.data.totalLeads}</dd></div>
            <div><dt className="text-slate-500">Visit requests</dt><dd className="font-bold">{overview.data.totalVisitRequests}</dd></div>
          </dl>
        </Card>
      )}
    </div>
  );
}
