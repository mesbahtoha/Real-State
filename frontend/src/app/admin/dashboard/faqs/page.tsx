'use client';

import { CrudPage } from '@/components/admin/CrudPage';
import { faqSchema } from '@/schemas/cms.schema';
import { faqService } from '@/services/cms.service';

export default function FaqsAdminPage() {
  return (
    <CrudPage
      title="FAQs"
      noun="question"
      description="Shown on the FAQ page. The first five also appear on the homepage."
      queryKey="admin-faqs"
      service={faqService}
      schema={faqSchema}
      nameOf={(f) => f.question}
      fields={[
        { name: 'question', label: 'Question', required: true },
        { name: 'answer', label: 'Answer', kind: 'textarea', required: true },
        { name: 'sortOrder', label: 'Position', kind: 'number', hint: 'Lower numbers come first.' },
      ]}
      columns={[
        { header: 'Question', render: (f) => <span className="font-semibold">{f.question}</span> },
        { header: 'Answer', render: (f) => <span className="line-clamp-2 max-w-lg text-ink-soft">{f.answer}</span> },
        { header: 'Position', render: (f) => f.sortOrder },
      ]}
    />
  );
}
