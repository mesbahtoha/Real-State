'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AdminHeading, QueryView } from '@/components/admin/AdminKit';
import { RecordForm } from '@/components/admin/FormFields';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog, Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { useT } from '@/i18n/client';
import { apiErrorMessage } from '@/lib/axios';
import { cn } from '@/lib/utils';
import { nameSchema } from '@/schemas/category.schema';
import { locationService as api } from '@/services/location.service';

interface Place {
  id: string;
  name: string;
}

const LEVELS = [
  { noun: 'division', plural: 'Divisions', list: () => api.divisions(), create: (name: string) => api.createDivision(name), update: api.updateDivision, remove: api.deleteDivision },
  { noun: 'district', plural: 'Districts', list: api.districts, create: (name: string, divisionId: string) => api.createDistrict({ name, divisionId }), update: api.updateDistrict, remove: api.deleteDistrict },
  { noun: 'upazila', plural: 'Upazilas', list: api.upazilas, create: (name: string, districtId: string) => api.createUpazila({ name, districtId }), update: api.updateUpazila, remove: api.deleteUpazila },
  { noun: 'area', plural: 'Areas', list: api.areas, create: (name: string, upazilaId: string) => api.createArea({ name, upazilaId }), update: api.updateArea, remove: api.deleteArea },
];

export default function LocationsAdminPage() {
  // The chosen place at each level; choosing one clears everything below it.
  const [path, setPath] = useState<Place[]>([]);
  return (
    <>
      <AdminHeading title="Locations" description="Choose a division to see its districts, then keep going down to areas. Listings are placed in an area." />
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
        {LEVELS.map((_, i) => (
          <LevelColumn key={i} level={i} parent={i ? path[i - 1] : undefined} selected={path[i]} onSelect={(p) => setPath([...path.slice(0, i), ...(p ? [p] : [])])} />
        ))}
      </div>
    </>
  );
}

function LevelColumn({ level, parent, selected, onSelect }: { level: number; parent?: Place; selected?: Place; onSelect: (p: Place | null) => void }) {
  const t = useT();
  const { noun, plural, list, create, update, remove } = LEVELS[level];
  const qc = useQueryClient();
  const enabled = level === 0 || !!parent;
  const key = ['admin-locations', noun, parent?.id ?? ''];
  const query = useQuery<Place[]>({ queryKey: key, queryFn: () => list(parent?.id ?? ''), enabled });
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<Place | null>(null);
  const [deleting, setDeleting] = useState<Place | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: key });
  const onError = (e: unknown) => toast.error(t(apiErrorMessage(e)));

  const add = useMutation({
    mutationFn: () => create(name.trim(), parent?.id ?? ''),
    onSuccess: () => {
      toast.success(t('Added {noun}', { noun: name.trim() }));
      setName('');
      return refresh();
    },
    onError,
  });
  const del = useMutation({
    mutationFn: (p: Place) => remove(p.id),
    onSuccess: (_, p) => {
      toast.success(t('Deleted {noun}', { noun: t(p.name) }));
      if (selected?.id === p.id) onSelect(null);
      return refresh();
    },
    onError,
    onSettled: () => setDeleting(null),
  });

  return (
    <section aria-label={t(plural)} className="flex flex-col rounded-lg border border-line bg-surface">
      <h2 className="border-b border-line px-4 py-3 font-display text-lg font-semibold">
        {t(plural)}
        {parent && <span className="font-sans text-base font-normal text-ink-soft"> {t('in {name}', { name: t(parent.name) })}</span>}
      </h2>
      {enabled ? (
        <>
          <div className="max-h-96 min-h-24 flex-1 overflow-y-auto p-2">
            <QueryView query={query}>
              {(rows) =>
                rows.length ? (
                  <ul>
                    {rows.map((p) => (
                      <li key={p.id} className={cn('flex items-center rounded-md', selected?.id === p.id ? 'bg-pond-light' : 'hover:bg-mist')}>
                        {level < 3 ? (
                          <button type="button" aria-pressed={selected?.id === p.id} onClick={() => onSelect(p)} className="min-w-0 flex-1 px-2 py-2 text-left font-medium">
                            {t(p.name)}
                          </button>
                        ) : (
                          <span className="min-w-0 flex-1 px-2 py-2 font-medium">{t(p.name)}</span>
                        )}
                        <button type="button" aria-label={t('Rename {name}', { name: t(p.name) })} onClick={() => setEditing(p)} className="rounded-md p-2 text-ink-soft hover:text-ink">
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button type="button" aria-label={t('Delete {name}', { name: t(p.name) })} onClick={() => setDeleting(p)} className="rounded-md p-2 text-ink-soft hover:text-flame">
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="p-2 text-ink-soft">{t('None yet. Add the first below.')}</p>
                )
              }
            </QueryView>
          </div>
          <form
            className="flex gap-2 border-t border-line p-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim().length >= 2) add.mutate();
            }}
          >
            <div className="min-w-0 flex-1">
              <Input aria-label={t('New {noun}', { noun: t(noun) })} placeholder={t('New {noun}', { noun: t(noun) })} value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
            </div>
            <Button type="submit" loading={add.isPending} disabled={name.trim().length < 2} className="px-4">
              {t('Add')}
            </Button>
          </form>
        </>
      ) : (
        <p className="p-4 text-ink-soft">{t(level === 2 ? 'Choose a district first.' : level === 3 ? 'Choose an upazila first.' : 'Choose a division first.')}</p>
      )}
      <Dialog open={!!editing} onClose={() => setEditing(null)} title={t('Rename {name}', { name: t(noun) })}>
        {editing && (
          <RecordForm
            schema={nameSchema}
            values={editing}
            fields={[{ name: 'name', label: 'Name', required: true }]}
            submitLabel="Save changes"
            onSave={async (payload) => {
              await update(editing.id, payload);
              toast.success(t('Saved changes'));
              if (selected?.id === editing.id) onSelect({ ...editing, name: String(payload.name) });
              setEditing(null);
              await refresh();
            }}
          />
        )}
      </Dialog>
      <ConfirmDialog
        open={!!deleting}
        danger
        title={t('Delete {noun}', { noun: t(noun) })}
        description={deleting ? t('Delete “{name}”? This cannot be undone.', { name: t(deleting.name) }) : ''}
        confirmLabel={t('Delete {noun}', { noun: t(noun) })}
        loading={del.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && del.mutate(deleting)}
      />
    </section>
  );
}
