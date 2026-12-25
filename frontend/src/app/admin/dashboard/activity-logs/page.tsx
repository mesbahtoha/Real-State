'use client';

import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { AdminHeading, DataTable, Pager, QueryView } from '@/components/admin/AdminKit';
import { useLang, useT } from '@/i18n/client';
import { formatDateTime } from '@/lib/utils';
import { analyticsService } from '@/services/analytics.service';

const words = (code: string) => {
  const text = code.toLowerCase().replace(/[_.-]+/g, ' ');
  return text[0].toUpperCase() + text.slice(1);
};

export default function ActivityLogsPage() {
  const t = useT();
  const lang = useLang();
  const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ['activity-logs', page], queryFn: () => analyticsService.activityLogs(page), placeholderData: keepPreviousData });
  return (
    <>
      <AdminHeading title="Activity" description="What admins have changed, newest first." />
      <QueryView query={query}>
        {({ data, meta }) => (
          <>
            <DataTable
              label="Activity"
              rows={data}
              empty="No changes recorded yet."
              columns={[
                { header: 'When', className: 'whitespace-nowrap', render: (l) => formatDateTime(l.createdAt, lang) },
                { header: 'Who', render: (l) => l.admin?.name ?? t('Removed admin') },
                { header: 'What', render: (l) => <span className="font-semibold">{t(words(l.action))}</span> },
                { header: 'Details', render: (l) => <span className="text-ink-soft">{l.description || l.entity || '—'}</span> },
              ]}
            />
            <Pager meta={meta} onChange={setPage} />
          </>
        )}
      </QueryView>
    </>
  );
}
