'use client';

import { RequestsPage } from '@/components/admin/RequestsPage';
import { VISIT_STATUS_LABELS } from '@/lib/constants';
import { formatDate } from '@/lib/utils';
import { visitService } from '@/services/lead.service';

export default function VisitRequestsAdminPage() {
  return (
    <RequestsPage
      title="Visit requests"
      noun="visit request"
      description="People who want to see a property. Call to confirm the time."
      queryKey="admin-visits"
      service={visitService}
      statuses={VISIT_STATUS_LABELS}
      extra={{
        header: 'Wants to visit',
        render: (v) => (
          <>
            <span className="block whitespace-nowrap font-semibold">{v.preferredDate ? formatDate(v.preferredDate) : 'Any day'}</span>
            {v.preferredTime ?? 'Any time'}
          </>
        ),
      }}
    />
  );
}
