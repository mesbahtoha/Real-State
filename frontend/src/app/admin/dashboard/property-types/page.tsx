'use client';

import { CrudPage } from '@/components/admin/CrudPage';
import { propertyTypeSchema } from '@/schemas/category.schema';
import { propertyTypeService } from '@/services/category.service';

export default function PropertyTypesAdminPage() {
  return (
    <CrudPage
      title="Property types"
      noun="property type"
      description="What a listing is: an apartment, a house, a plot, an office."
      queryKey="admin-property-types"
      service={propertyTypeService}
      schema={propertyTypeSchema}
      nameOf={(t) => t.name}
      fields={[
        { name: 'name', label: 'Name', required: true },
        { name: 'description', label: 'Description', kind: 'textarea' },
      ]}
      columns={[
        { header: 'Name', render: (t) => <span className="font-semibold">{t.name}</span> },
        { header: 'Description', render: (t) => <span className="line-clamp-2 max-w-md text-ink-soft">{t.description}</span> },
      ]}
    />
  );
}
