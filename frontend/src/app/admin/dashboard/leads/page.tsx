'use client';

import { RequestsPage } from '@/components/admin/RequestsPage';
import { useT } from '@/i18n/client';
import { LEAD_STATUS_LABELS } from '@/lib/constants';
import { leadService } from '@/services/lead.service';

export default function LeadsAdminPage() {
  const t = useT();
  return (
    <RequestsPage
      title="Inquiries"
      noun="inquiry"
      description="Messages sent from listings and the contact page."
      queryKey="admin-leads"
      service={leadService}
      statuses={LEAD_STATUS_LABELS}
      extra={{ header: 'Came from', render: (l) => t(l.whatsappClicked ? 'WhatsApp' : l.source === 'website' ? 'Website' : l.source || '—') }}
    />
  );
}
