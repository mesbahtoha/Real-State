'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { ZodType } from 'zod';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog, Dialog } from '@/components/ui/Dialog';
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
  const qc = useQueryClient();
  const [editing, setEditing] = useState<T | 'new' | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);
  const query = useQuery({ queryKey: [queryKey], queryFn: service.adminList });
  const refresh = () => qc.invalidateQueries({ queryKey: [queryKey] });
  const onError = (e: unknown) => toast.error(apiErrorMessage(e));

  const toggle = useMutation({
    mutationFn: (row: T) => service.update(row.id, { isActive: !row.isActive }),
    onSuccess: (_, row) => {
      toast.success(row.isActive ? `${nameOf(row)} is now hidden` : `${nameOf(row)} is now visible`);
      return refresh();
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (row: T) => service.remove(row.id),
    onSuccess: () => {
      toast.success(`Deleted ${noun}`);
      return refresh();
    },
    onError,
    onSettled: () => setDeleting(null),
  });

  return (
    <>
      <AdminHeading title={title} description={description}>
        <Button onClick={() => setEditing('new')}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add {noun}
        </Button>
      </AdminHeading>
      <QueryView query={query}>
        {(rows) => (
          <DataTable
            label={title}
            rows={rows}
            empty={`Nothing here yet. Add your first ${noun}.`}
            columns={[
              ...columns,
              {
                header: 'On site',
                render: (r) => (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={r.isActive}
                    aria-label={`Show ${nameOf(r)} on the site`}
                    disabled={toggle.isPending && toggle.variables?.id === r.id}
                    onClick={() => toggle.mutate(r)}
                    className={cn('relative h-6 w-11 rounded-full transition-colors', r.isActive ? 'bg-pond' : 'bg-ink/35')}
                  >
                    <span className={cn('absolute top-1 h-4 w-4 rounded-full bg-white transition-[left]', r.isActive ? 'left-6' : 'left-1')} />
                  </button>
                ),
              },
            ]}
            actions={(r) => (
              <>
                <Button variant="ghost" size="sm" onClick={() => setEditing(r)} aria-label={`Edit ${nameOf(r)}`}>
                  <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleting(r)} aria-label={`Delete ${nameOf(r)}`} className="text-flame">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </>
            )}
          />
        )}
      </QueryView>
      <Dialog open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? `Add ${noun}` : `Edit ${noun}`}>
        {editing && (
          <RecordForm
            schema={schema}
            fields={fields}
            values={editing === 'new' ? { sortOrder: 0 } : editing}
            submitLabel={editing === 'new' ? `Add ${noun}` : 'Save changes'}
            onSave={async (payload) => {
              if (editing === 'new') await service.create(payload);
              else await service.update(editing.id, payload);
              toast.success(editing === 'new' ? `Added ${noun}` : 'Saved changes');
              setEditing(null);
              await refresh();
            }}
          />
        )}
      </Dialog>
      <ConfirmDialog
        open={!!deleting}
        danger
        title={`Delete ${noun}`}
        description={deleting ? `Delete “${nameOf(deleting)}”? This cannot be undone. To keep it but take it off the site, switch it off instead.` : ''}
        confirmLabel={`Delete ${noun}`}
        loading={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting)}
      />
    </>
  );
}
