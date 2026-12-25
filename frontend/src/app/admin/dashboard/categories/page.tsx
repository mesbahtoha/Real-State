'use client';

import { CrudPage } from '@/components/admin/CrudPage';
import { categorySchema } from '@/schemas/category.schema';
import { categoryService } from '@/services/category.service';

export default function CategoriesAdminPage() {
  return (
    <CrudPage
      title="Categories"
      noun="category"
      description="The main groups visitors browse. Residential, commercial, luxury and land also appear in the 3D scene on the homepage."
      queryKey="admin-categories"
      service={categoryService}
      schema={categorySchema}
      nameOf={(c) => c.name}
      fields={[
        { name: 'name', label: 'Name', required: true },
        { name: 'description', label: 'Description', kind: 'textarea' },
        { name: 'imageUrl', label: 'Image address', kind: 'url', hint: 'Copy one from Media, or leave empty.' },
        { name: 'sortOrder', label: 'Position', kind: 'number', hint: 'Lower numbers come first.' },
      ]}
      columns={[
        { header: 'Name', render: (c) => <span className="font-semibold">{c.name}</span> },
        { header: 'Description', render: (c) => <span className="line-clamp-2 max-w-md text-ink-soft">{c.description}</span> },
        { header: 'Listings', render: (c) => c._count?.properties ?? 0 },
      ]}
    />
  );
}
