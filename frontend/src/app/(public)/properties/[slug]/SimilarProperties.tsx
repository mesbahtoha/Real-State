'use client';

import { useQuery } from '@tanstack/react-query';
import { propertyService } from '@/services/property.service';
import { PropertyGrid } from '@/components/property/PropertyCard';

export function SimilarProperties({ slug }: { slug: string }) {
  const { data, isPending } = useQuery({
    queryKey: ['similar', slug],
    queryFn: () => propertyService.similar(slug),
  });
  if (isPending) return <p className="text-sm text-slate-500">Loading similar properties…</p>;
  if (!data?.length) return <p className="text-sm text-slate-500">No similar properties found.</p>;
  return <PropertyGrid properties={data} />;
}
