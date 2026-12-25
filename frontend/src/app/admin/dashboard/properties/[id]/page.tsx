'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { propertyService } from '@/services/property.service';
import { ErrorState } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { formatPrice } from '@/lib/utils';

export default function AdminPropertyViewPage() {
  const { id } = useParams<{ id: string }>();
  const query = useQuery({ queryKey: ['admin-property', id], queryFn: () => propertyService.adminGet(id) });
  if (query.isPending) return <p className="text-sm text-slate-500" role="status">Loading…</p>;
  if (query.isError || !query.data) return <ErrorState message="Unable to load property." onRetry={() => query.refetch()} />;
  const p = query.data;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">{p.title}</h1>
        <Link href={`/admin/dashboard/properties/${p.id}/edit`}><Button>Edit</Button></Link>
      </div>
      <dl className="grid gap-2 rounded-xl border border-border bg-white p-4 text-sm sm:grid-cols-2">
        <div><dt className="text-slate-500">Property ID</dt><dd className="font-mono">{p.propertyId}</dd></div>
        <div><dt className="text-slate-500">Slug</dt><dd>{p.slug}</dd></div>
        <div><dt className="text-slate-500">Status</dt><dd>{p.status}</dd></div>
        <div><dt className="text-slate-500">Price</dt><dd>{formatPrice(p.price)}</dd></div>
        <div><dt className="text-slate-500">Images</dt><dd>{p.images?.length ?? 0}</dd></div>
      </dl>
    </div>
  );
}
