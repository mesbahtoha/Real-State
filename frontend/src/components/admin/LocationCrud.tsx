'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { locationService } from '@/services/location.service';
import { apiErrorMessage } from '@/lib/axios';
import { DataTable, ErrorState, Modal } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

function useAdminLocations() {
  const divisions = useQuery({ queryKey: ['divisions'], queryFn: locationService.divisions });
  return { divisions };
}

export function LocationCrud({
  title,
  parentLabel,
  parentField,
  parentOptions,
  list,
  onCreate,
  onDelete,
  nameLabel = 'Name',
}: {
  title: string;
  parentLabel?: string;
  parentField?: string;
  parentOptions?: Array<{ label: string; value: string }>;
  list: any[] | undefined;
  onCreate: (v: any) => Promise<unknown>;
  onDelete: (id: string) => Promise<unknown>;
  nameLabel?: string;
}) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset } = useForm<any>({ defaultValues: {} });
  const create = useMutation({
    mutationFn: onCreate,
    onSuccess: () => {
      toast.success('Created');
      setOpen(false);
      reset();
      qc.invalidateQueries();
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: onDelete,
    onSuccess: () => {
      toast.success('Deleted');
      qc.invalidateQueries();
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">{title}</h1>
        <Button onClick={() => setOpen(true)}>New {title.slice(0, -1)}</Button>
      </div>
      <DataTable
        rows={list ?? []}
        keyOf={(r) => r.id}
        emptyTitle={`No ${title.toLowerCase()} yet`}
        columns={[
          { header: nameLabel, render: (r) => <span className="font-medium">{r.name}</span> },
          { header: 'Slug', render: (r) => <span className="font-mono text-xs">{r.slug}</span> },
          { header: 'Actions', render: (r) => <button className="rounded-md border border-red-200 px-2 py-1 text-xs text-danger" onClick={() => { if (confirm(`Delete "${r.name}"?`)) remove.mutate(r.id); }}>Delete</button> },
        ]}
      />
      <Modal open={open} onClose={() => setOpen(false)} title={`New ${title.slice(0, -1)}`}>
        <form className="space-y-3" onSubmit={handleSubmit((v) => create.mutate(v))}>
          <Input label={nameLabel} required {...register('name')} />
          {parentLabel && parentField && parentOptions && <Select label={parentLabel} {...register(parentField)} options={parentOptions} placeholder={`Select ${parentLabel.toLowerCase()}`} />}
          <Button type="submit" className="w-full" loading={create.isPending}>Create</Button>
        </form>
      </Modal>
    </div>
  );
}

export function DivisionsPage() {
  const { divisions } = useAdminLocations();
  if (divisions.isPending) return <p className="text-sm text-slate-500" role="status">Loading…</p>;
  if (divisions.isError) return <ErrorState message="Unable to load divisions." onRetry={() => divisions.refetch()} />;
  return (
    <LocationCrud
      title="Divisions"
      list={divisions.data}
      onCreate={(v) => locationService.createDivision(v.name)}
      onDelete={(id) => locationService.deleteDivision(id)}
    />
  );
}
