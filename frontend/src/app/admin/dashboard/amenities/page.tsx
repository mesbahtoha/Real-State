'use client';

import { CrudPage } from '@/components/admin/CrudPage';
import { nameSchema } from '@/schemas/category.schema';
import { amenityService } from '@/services/category.service';

export default function AmenitiesAdminPage() {
  return (
    <CrudPage
      title="Amenities"
      noun="amenity"
      description="Features that can be ticked on a listing, such as a lift or a generator."
      queryKey="admin-amenities"
      service={amenityService}
      schema={nameSchema}
      nameOf={(a) => a.name}
      fields={[{ name: 'name', label: 'Name', required: true }]}
      columns={[{ header: 'Name', render: (a) => <span className="font-semibold">{a.name}</span> }]}
    />
  );
}
