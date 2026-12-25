'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { amenityService } from '@/services/category.service';
import { apiErrorMessage } from '@/lib/axios';
import { DataTable, ErrorState, Modal } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function AdminAmenitiesPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const query = useQuery({ queryKey: ['admin-amenities'], queryFn: amenityService.adminList });
  const { register, handleSubmit, reset } = useForm({ defaultValues: { name: '', icon: '' } });
  const create = useMutation({
    mutationFn: (v: any) => amenityService.create(v),
    onSuccess: () => {
      toast.success('Created');
      setOpen(false);
      reset();
      qc.invalidateQueries({ queryKey: ['admin-amenities'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: (id: string) => amenityService.remove(id),
    onSuccess: () => {
      toast.success('Deleted');
      qc.invalidateQueries({ queryKey: ['admin-amenities'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Amenities</h1>
        <Button onClick={() => setOpen(true)}>New Amenity</Button>
      </div>
      {query.isPending && <p className="text-sm text-slate-500" role="status">Loading…</p>}
      {query.isError && <ErrorState message="Unable to load." onRetry={() => query.refetch()} />}
      {query.data && (
        <DataTable
          rows={query.data}
          keyOf={(r) => r.id}
          emptyTitle="No amenities yet"
          columns={[
            { header: 'Name', render: (r) => r.name },
            { header: 'Icon', render: (r) => r.icon ?? '—' },
            { header: 'Actions', render: (r) => <button className="rounded-md border border-red-200 px-2 py-1 text-xs text-danger" onClick={() => { if (confirm(`Delete "${r.name}"?`)) remove.mutate(r.id); }}>Delete</button> },
          ]}
        />
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="New Amenity">
        <form className="space-y-3" onSubmit={handleSubmit((v) => create.mutate(v))}>
          <Input label="Name" required {...register('name')} />
          <Input label="Icon" placeholder="e.g. Car" {...register('icon')} />
          <Button type="submit" className="w-full" loading={create.isPending}>Create</Button>
        </form>
      </Modal>
    </div>
  );
}
