'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AdminHeading, Panel, QueryView } from '@/components/admin/AdminKit';
import { RecordForm } from '@/components/admin/FormFields';
import { useT } from '@/i18n/client';
import { seoSchema } from '@/schemas/cms.schema';
import { seoService } from '@/services/cms.service';

export default function SeoAdminPage() {
  const t = useT();
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ['admin-seo'], queryFn: seoService.adminList });
  return (
    <>
      <AdminHeading title="Search engines" description="The title and description Google and social apps show for each page. Listings have their own, on the listing form." />
      <QueryView query={query}>
        {(rows) => (
          <div className="grid gap-5 xl:grid-cols-2">
            {rows.map((s) => (
              <Panel key={s.id} title={`${s.pageKey[0].toUpperCase()}${s.pageKey.slice(1)} page`}>
                <RecordForm
                  schema={seoSchema}
                  values={s}
                  submitLabel="Save changes"
                  fields={[
                    { name: 'metaTitle', label: 'Title', hint: 'About 60 characters fit in search results.' },
                    { name: 'metaDescription', label: 'Description', kind: 'textarea', hint: 'About 155 characters fit.' },
                    { name: 'keywords', label: 'Keywords' },
                    { name: 'ogImage', label: 'Sharing image', kind: 'image', hint: 'Shown when the page is shared on Facebook or WhatsApp.' },
                  ]}
                  onSave={async (payload) => {
                    await seoService.update(s.pageKey, payload);
                    toast.success(t('Saved changes'));
                    await qc.invalidateQueries({ queryKey: ['admin-seo'] });
                  }}
                />
              </Panel>
            ))}
          </div>
        )}
      </QueryView>
    </>
  );
}
