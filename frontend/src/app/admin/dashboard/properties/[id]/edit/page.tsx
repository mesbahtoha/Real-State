'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { propertyService } from '@/services/property.service';
import { PropertyForm } from '@/components/admin/PropertyForm';
import { ErrorState } from '@/components/ui/Feedback';

export default function EditPropertyPage() {
  const { id } = useParams<{ id: string }>();
  const query = useQuery({ queryKey: ['admin-property', id], queryFn: () => propertyService.adminGet(id) });
  if (query.isPending) return <p className="text-sm text-slate-500" role="status">Loading…</p>;
  if (query.isError || !query.data) return <ErrorState message="Unable to load property." onRetry={() => query.refetch()} />;
  const p: any = query.data;
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Edit Property</h1>
      <PropertyForm
        id={p.id}
        initial={{
          title: p.title,
          categoryId: p.categoryId,
          propertyTypeId: p.propertyTypeId,
          purpose: p.purpose,
          status: p.status,
          price: p.price ?? undefined,
          priceType: p.priceType,
          areaSqft: p.areaSqft ?? undefined,
          bedrooms: p.bedrooms ?? undefined,
          bathrooms: p.bathrooms ?? undefined,
          balconies: p.balconies ?? undefined,
          floorNumber: p.floorNumber ?? undefined,
          totalFloors: p.totalFloors ?? undefined,
          parkingSpaces: p.parkingSpaces ?? undefined,
          facing: p.facing ?? undefined,
          yearBuilt: p.yearBuilt ?? undefined,
          address: p.address ?? undefined,
          areaId: p.areaId ?? undefined,
          isFeatured: p.isFeatured,
          isVerified: p.isVerified,
          videoUrl: p.videoUrl ?? '',
          seoTitle: p.seoTitle ?? '',
          seoDescription: p.seoDescription ?? '',
          amenityIds: (p.amenities ?? []).map((a: any) => a.amenity?.id ?? a.id).filter(Boolean),
        }}
      />
    </div>
  );
}
