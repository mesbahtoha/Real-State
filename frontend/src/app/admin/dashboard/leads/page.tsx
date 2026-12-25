'use client';

import { RequestsPage } from '@/components/admin/RequestsPage';
import { LEAD_STATUS_LABELS } from '@/lib/constants';
import { leadService } from '@/services/lead.service';

export default function LeadsAdminPage() {
  return (
    <RequestsPage
      title="Inquiries"
      noun="inquiry"
      description="Messages sent from listings and the contact page."
      queryKey="admin-leads"
      service={leadService}
      statuses={LEAD_STATUS_LABELS}
      extra={{ header: 'Came from', render: (l) => (l.whatsappClicked ? 'WhatsApp' : l.source === 'website' ? 'Website' : l.source || '—') }}
    />
  );
}
