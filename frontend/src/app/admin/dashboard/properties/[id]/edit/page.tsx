'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { AdminHeading, QueryView } from '@/components/admin/AdminKit';
import { PropertyForm } from '@/components/admin/PropertyForm';
import { ButtonLink } from '@/components/ui/Button';
import { useT } from '@/i18n/client';
import { propertyService } from '@/services/property.service';

export default function EditPropertyPage() {
  const t = useT();
  const { id } = useParams<{ id: string }>();
  // Fetched fresh on every visit: the form must not start from an old copy.
  const query = useQuery({ queryKey: ['admin-property', id], queryFn: () => propertyService.adminGet(id), gcTime: 0, staleTime: Infinity });
  return (
    <QueryView query={query}>
      {(p) => (
        <>
          <AdminHeading title={p.title} description={p.propertyId}>
            {['PUBLISHED', 'SOLD', 'RENTED'].includes(p.status) && (
              <ButtonLink href={`/properties/${p.slug}`} target="_blank" variant="outline">
                {t('View on the site')}
              </ButtonLink>
            )}
          </AdminHeading>
          <PropertyForm property={p} />
        </>
      )}
    </QueryView>
  );
}
