'use client';

import { CrudPage } from '@/components/admin/CrudPage';
import { testimonialSchema } from '@/schemas/cms.schema';
import { testimonialService } from '@/services/cms.service';

export default function TestimonialsAdminPage() {
  return (
    <CrudPage
      title="Testimonials"
      noun="testimonial"
      description="What clients have said, shown on the homepage. Publish real reviews only."
      queryKey="admin-testimonials"
      service={testimonialService}
      schema={testimonialSchema}
      nameOf={(t) => t.name}
      fields={[
        { name: 'name', label: 'Name', required: true },
        { name: 'designation', label: 'Who they are', hint: 'For example: Bought a flat in Banani' },
        { name: 'imageUrl', label: 'Photo', kind: 'image', hint: 'Only with the client’s permission.' },
        { name: 'review', label: 'Review', kind: 'textarea', required: true },
        { name: 'rating', label: 'Rating', kind: 'number', hint: '1 to 5, or empty.' },
        { name: 'sortOrder', label: 'Position', kind: 'number', hint: 'Lower numbers come first.' },
      ]}
      columns={[
        { header: 'Name', render: (t) => <span className="font-semibold">{t.name}</span> },
        { header: 'Review', render: (t) => <span className="line-clamp-2 max-w-lg text-ink-soft">{t.review}</span> },
        { header: 'Rating', render: (t) => (t.rating ? `${t.rating} of 5` : '—') },
      ]}
    />
  );
}
