'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { AdminHeading, DataTable, QueryView } from '@/components/admin/AdminKit';
import { RecordForm } from '@/components/admin/FormFields';
import { Badge } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useT } from '@/i18n/client';
import { sectionSchema } from '@/schemas/cms.schema';
import { homepageService } from '@/services/cms.service';
import type { HomepageSection } from '@/types/homepage';

const NAMES: Record<string, string> = {
  hero: 'Headline and search',
  'featured-properties': 'Featured properties',
  categories: 'Categories',
  locations: 'Locations',
  'why-us': 'What to expect',
  'latest-properties': 'Latest properties',
  statistics: 'Listing totals',
  testimonials: 'Testimonials',
  faq: 'Questions',
  cta: 'Closing invitation',
};
const nameOf = (s: HomepageSection) => NAMES[s.sectionKey] ?? s.sectionKey;

export default function HomepageAdminPage() {
  const t = useT();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<HomepageSection | null>(null);
  const query = useQuery({ queryKey: ['admin-homepage'], queryFn: homepageService.adminList });
  return (
    <>
      <AdminHeading title="Homepage" description="Choose which sections appear, in what order, and what they say. Sections with nothing to show stay hidden. Changes appear right away." />
      <QueryView query={query}>
        {(rows) => (
          <DataTable
            label="Homepage sections"
            rows={[...rows].sort((a, b) => a.sortOrder - b.sortOrder)}
            empty="No sections yet. Run the database seed to create them."
            columns={[
              { header: 'Section', render: (s) => <span className="font-semibold">{t(nameOf(s))}</span> },
              { header: 'Title', render: (s) => s.title || <span className="text-ink-soft">{t('Standard title')}</span> },
              { header: 'Position', render: (s) => t(String(s.sortOrder)) },
              { header: 'On site', render: (s) => <Badge className={s.isEnabled ? 'bg-pond-light' : 'bg-mist-deep text-ink-soft'}>{t(s.isEnabled ? 'Shown' : 'Hidden')}</Badge> },
            ]}
            actions={(s) => (
              <Button variant="ghost" size="sm" onClick={() => setEditing(s)} aria-label={t('Edit {name}', { name: t(nameOf(s)) })}>
                <Pencil className="h-4 w-4" aria-hidden="true" /> {t('Edit')}
              </Button>
            )}
          />
        )}
      </QueryView>
      <Dialog open={!!editing} onClose={() => setEditing(null)} title={editing ? nameOf(editing) : ''}>
        {editing && (
          <RecordForm
            schema={sectionSchema}
            values={editing}
            submitLabel="Save changes"
            fields={[
              { name: 'title', label: 'Title', hint: 'Leave empty for the standard title.' },
              { name: 'subtitle', label: 'Subtitle' },
              { name: 'description', label: 'Description', kind: 'textarea' },
              { name: 'buttonText', label: 'Button text' },
              { name: 'buttonUrl', label: 'Button link', hint: 'A path such as /contact, or a full https:// address.' },
              { name: 'sortOrder', label: 'Position', kind: 'number', hint: 'Lower numbers come first.' },
              { name: 'isEnabled', label: 'Show this section', kind: 'checkbox' },
            ]}
            onSave={async (payload) => {
              await homepageService.updateSection(editing.sectionKey, payload);
              toast.success(t('Saved changes'));
              setEditing(null);
              await qc.invalidateQueries({ queryKey: ['admin-homepage'] });
            }}
          />
        )}
      </Dialog>
    </>
  );
}
