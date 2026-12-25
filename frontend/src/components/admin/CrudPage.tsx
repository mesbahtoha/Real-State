'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { ZodType } from 'zod';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog, Dialog } from '@/components/ui/Dialog';
import { useT } from '@/i18n/client';
import { apiErrorMessage } from '@/lib/axios';
import { cn } from '@/lib/utils';
import { AdminHeading, DataTable, QueryView, type Column } from './AdminKit';
import { RecordForm, type FieldSpec } from './FormFields';

type Row = { id: string; isActive: boolean };

interface CrudPageProps<T extends Row> {
  title: string;
  description?: string;
  /** Singular, lower case: "category". */
  noun: string;
  queryKey: string;
  service: {
    adminList: () => Promise<T[]>;
    create: (payload: Record<string, unknown>) => Promise<unknown>;
    update: (id: string, payload: Record<string, unknown>) => Promise<unknown>;
    remove: (id: string) => Promise<unknown>;
  };
  schema: ZodType<any, any>;
  fields: FieldSpec[];
  columns: Column<T>[];
  nameOf: (row: T) => string;
}

/** List, add, edit, show or hide, and delete: the whole life of a simple record. */
export function CrudPage<T extends Row>({ title, description, noun, queryKey, service, schema, fields, columns, nameOf }: CrudPageProps<T>) {
  const t = useT();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<T | 'new' | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);
  const query = useQuery({ queryKey: [queryKey], queryFn: service.adminList });
  const refresh = () => qc.invalidateQueries({ queryKey: [queryKey] });
  const onError = (e: unknown) => toast.error(t(apiErrorMessage(e)));

  const toggle = useMutation({
    mutationFn: (row: T) => service.update(row.id, { isActive: !row.isActive }),
    onSuccess: (_, row) => {
      toast.success(t(row.isActive ? '{name} is now hidden' : '{name} is now visible', { name: t(nameOf(row)) }));
      return refresh();
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (row: T) => service.remove(row.id),
    onSuccess: () => {
      toast.success(t('Deleted {noun}', { noun: t(noun) }));
      return refresh();
    },
    onError,
    onSettled: () => setDeleting(null),
  });

  return (
    <>
      <AdminHeading title={title} description={description}>
        <Button onClick={() => setEditing('new')}>
          <Plus className="h-4 w-4" aria-hidden="true" /> {t('Add {noun}', { noun: t(noun) })}
        </Button>
      </AdminHeading>
      <QueryView query={query}>
        {(rows) => (
          <DataTable
            label={title}
            rows={rows}
            empty={t('Nothing here yet. Add your first {noun}.', { noun: t(noun) })}
            columns={[
              ...columns,
              {
                header: 'On site',
                render: (r) => (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={r.isActive}
                    aria-label={t('Show {name} on the site', { name: nameOf(r) })}
                    disabled={toggle.isPending && toggle.variables?.id === r.id}
                    onClick={() => toggle.mutate(r)}
                    className={cn('relative h-6 w-11 rounded-full transition-colors', r.isActive ? 'bg-pine' : 'bg-ink/35')}
                  >
                    <span className={cn('absolute top-1 h-4 w-4 rounded-full bg-white transition-[left]', r.isActive ? 'left-6' : 'left-1')} />
                  </button>
                ),
              },
            ]}
            actions={(r) => (
              <>
                <Button variant="ghost" size="sm" onClick={() => setEditing(r)} aria-label={t('Edit {name}', { name: nameOf(r) })}>
                  <Pencil className="h-4 w-4" aria-hidden="true" /> {t('Edit')}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleting(r)} aria-label={t('Delete {name}', { name: nameOf(r) })} className="text-flame">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </>
            )}
          />
        )}
      </QueryView>
      <Dialog open={!!editing} onClose={() => setEditing(null)} title={t(editing === 'new' ? 'Add {noun}' : 'Edit {noun}', { noun: t(noun) })}>
        {editing && (
          <RecordForm
            schema={schema}
            fields={fields}
            values={editing === 'new' ? { sortOrder: 0 } : editing}
            submitLabel={editing === 'new' ? t('Add {noun}', { noun: t(noun) }) : 'Save changes'}
            onSave={async (payload) => {
              if (editing === 'new') await service.create(payload);
              else await service.update(editing.id, payload);
              toast.success(editing === 'new' ? t('Added {noun}', { noun: t(noun) }) : t('Saved changes'));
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
        description={deleting ? t('Delete “{name}”? This cannot be undone. To keep it but take it off the site, switch it off instead.', { name: nameOf(deleting) }) : ''}
        confirmLabel={t('Delete {noun}', { noun: t(noun) })}
        loading={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting)}
      />
    </>
  );
}
