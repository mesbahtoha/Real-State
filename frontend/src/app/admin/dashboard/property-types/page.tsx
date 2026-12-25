'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { propertyTypeService } from '@/services/category.service';
import { apiErrorMessage } from '@/lib/axios';
import { DataTable, ErrorState, Modal } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function AdminPropertyTypesPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const query = useQuery({ queryKey: ['admin-types'], queryFn: propertyTypeService.adminList });
  const { register, handleSubmit, reset } = useForm({ defaultValues: { name: '', description: '' } });
  const create = useMutation({
    mutationFn: (v: any) => propertyTypeService.create(v),
    onSuccess: () => {
      toast.success('Created');
      setOpen(false);
      reset();
      qc.invalidateQueries({ queryKey: ['admin-types'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: (id: string) => propertyTypeService.remove(id),
    onSuccess: () => {
      toast.success('Deleted');
      qc.invalidateQueries({ queryKey: ['admin-types'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Property Types</h1>
        <Button onClick={() => setOpen(true)}>New Type</Button>
      </div>
      {query.isPending && <p className="text-sm text-slate-500" role="status">Loading…</p>}
      {query.isError && <ErrorState message="Unable to load." onRetry={() => query.refetch()} />}
      {query.data && (
        <DataTable
          rows={query.data}
          keyOf={(r) => r.id}
          emptyTitle="No types yet"
          columns={[
            { header: 'Name', render: (r) => r.name },
            { header: 'Slug', render: (r) => <span className="font-mono text-xs">{r.slug}</span> },
            { header: 'Actions', render: (r) => <button className="rounded-md border border-red-200 px-2 py-1 text-xs text-danger" onClick={() => { if (confirm(`Delete "${r.name}"?`)) remove.mutate(r.id); }}>Delete</button> },
          ]}
        />
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="New Property Type">
        <form className="space-y-3" onSubmit={handleSubmit((v) => create.mutate(v))}>
          <Input label="Name" required {...register('name')} />
          <Input label="Description" {...register('description')} />
          <Button type="submit" className="w-full" loading={create.isPending}>Create</Button>
        </form>
      </Modal>
    </div>
  );
}
