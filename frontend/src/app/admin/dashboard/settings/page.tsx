'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AdminHeading, Panel, QueryView } from '@/components/admin/AdminKit';
import { CrudPage } from '@/components/admin/CrudPage';
import { RecordForm } from '@/components/admin/FormFields';
import { useT } from '@/i18n/client';
import { settingsSchema, socialSchema } from '@/schemas/cms.schema';
import { settingsService, socialService } from '@/services/cms.service';

export default function SettingsAdminPage() {
  const t = useT();
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ['admin-settings'], queryFn: settingsService.get });
  return (
    <>
      <AdminHeading title="Settings" description="Your name and contact details, used across the site. Changes appear right away." />
      <QueryView query={query}>
        {(settings) => (
          <Panel className="max-w-2xl">
            <RecordForm
              schema={settingsSchema}
              values={settings}
              submitLabel="Save changes"
              fields={[
                { name: 'siteName', label: 'Business name' },
                { name: 'siteTitle', label: 'Site title', hint: 'Shown in the browser tab on pages without their own title.' },
                { name: 'siteDescription', label: 'About the business', kind: 'textarea' },
                { name: 'phone', label: 'Phone' },
                { name: 'whatsappNumber', label: 'WhatsApp number', hint: 'Turns on the WhatsApp buttons.' },
                { name: 'email', label: 'Email', kind: 'email' },
                { name: 'address', label: 'Office address', kind: 'textarea' },
                { name: 'openingHours', label: 'Opening hours' },
                { name: 'logoUrl', label: 'Logo', kind: 'image', hint: 'A square image works best.' },
                { name: 'faviconUrl', label: 'Browser icon', kind: 'image', hint: 'The small picture on the browser tab.' },
              ]}
              onSave={async (payload) => {
                await settingsService.update(payload);
                toast.success(t('Saved changes'));
                await qc.invalidateQueries({ queryKey: ['admin-settings'] });
              }}
            />
          </Panel>
        )}
      </QueryView>
      <div className="mt-12">
        <CrudPage
          title="Social links"
          noun="link"
          queryKey="admin-social-links"
          service={socialService}
          schema={socialSchema}
          nameOf={(s) => s.platform}
          fields={[
            { name: 'platform', label: 'Platform', required: true },
            { name: 'url', label: 'Address', kind: 'url', required: true },
            { name: 'sortOrder', label: 'Position', kind: 'number', hint: 'Lower numbers come first.' },
          ]}
          columns={[
            { header: 'Platform', render: (s) => <span className="font-semibold capitalize">{s.platform}</span> },
            { header: 'Address', render: (s) => <span className="break-all text-ink-soft">{s.url}</span> },
          ]}
        />
      </div>
    </>
  );
}
