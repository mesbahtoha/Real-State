'use client';

import { useQuery } from '@tanstack/react-query';
import { AdminHeading, DataTable, Panel, QueryView } from '@/components/admin/AdminKit';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { ButtonLink } from '@/components/ui/Button';
import { Link } from '@/components/ui/Link';
import { useT } from '@/i18n/client';
import { plural } from '@/lib/utils';
import { analyticsService } from '@/services/analytics.service';

const ROOT = '/admin/dashboard';

export default function DashboardPage() {
  const t = useT();
  const dashboard = useQuery({ queryKey: ['dashboard'], queryFn: analyticsService.dashboard });
  const top = useQuery({ queryKey: ['top-properties'], queryFn: analyticsService.topProperties });
  return (
    <>
      <AdminHeading title="Overview">
        <ButtonLink href={`${ROOT}/properties/new`}>{t('Add property')}</ButtonLink>
      </AdminHeading>
      <div className="space-y-6">
        <QueryView query={dashboard}>
          {(d) => (
            <>
              <Panel title="Waiting for you">
                <ul className="grid gap-3 sm:grid-cols-3">
                  <Todo href={`${ROOT}/leads`} n={d.leads.new} text={d.leads.new === 1 ? 'new inquiry to answer' : 'new inquiries to answer'} />
                  <Todo href={`${ROOT}/visit-requests`} n={d.visitRequests.pending} text={d.visitRequests.pending === 1 ? 'visit to confirm' : 'visits to confirm'} />
                  <Todo href={`${ROOT}/properties?status=DRAFT`} n={d.properties.draft} text={d.properties.draft === 1 ? 'draft to finish' : 'drafts to finish'} />
                </ul>
              </Panel>
              <div className="grid gap-6 lg:grid-cols-3">
                <Totals title="Properties" total={d.properties.total} rows={[['Published', d.properties.published], ['Featured', d.properties.featured], ['Sold', d.properties.sold], ['Rented', d.properties.rented]]} />
                <Totals title="Inquiries" total={d.leads.total} rows={[['New', d.leads.new], ['Contacted', d.leads.contacted], ['Closed', d.leads.closed]]} />
                <Totals title="Visit requests" total={d.visitRequests.total} rows={[['Pending', d.visitRequests.pending], ['Confirmed', d.visitRequests.confirmed], ['Completed', d.visitRequests.completed]]} />
              </div>
            </>
          )}
        </QueryView>
        <div>
          <h2 className="mb-3 font-display text-lg font-semibold">
            {t('Most viewed properties')}
          </h2>
          <QueryView query={top}>
            {(rows) => (
              <DataTable
                label="Most viewed properties"
                rows={rows}
                empty="Views are counted once a listing is published."
                columns={[
                  { header: 'Property', render: (p) => <Link href={`${ROOT}/properties/${p.id}/edit`} className="link">{p.title}</Link> },
                  { header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
                  { header: 'Views', render: (p) => t(String(p._count.views)) },
                  { header: 'Inquiries', render: (p) => t(String(p._count.leads)) },
                ]}
              />
            )}
          </QueryView>
        </div>
      </div>
    </>
  );
}

function Todo({ href, n, text }: { href: string; n: number; text: string }) {
  const t = useT();
  return (
    <li>
      <Link href={href} className={`flex h-full items-baseline gap-3 rounded-md px-4 py-3 ${n ? 'bg-sun text-onsun hover:bg-sun-dark' : 'bg-mist text-ink-soft hover:bg-mist-deep'}`}>
        <span className="display text-3xl">{t(String(n))}</span>
        <span className="font-medium">{t(text)}</span>
      </Link>
    </li>
  );
}

function Totals({ title, total, rows }: { title: string; total: number; rows: Array<[string, number]> }) {
  const t = useT();
  return (
    <Panel title={title} description={t(plural(total, 'in total', 'in total'))}>
      <dl className="divide-y divide-line">
        {rows.map(([label, n]) => (
          <div key={label} className="flex justify-between py-2">
            <dt>{t(label)}</dt>
            <dd className="font-semibold">{t(String(n))}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
