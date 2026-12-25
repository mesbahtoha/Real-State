'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { testimonialService } from '@/services/cms.service';
import { apiErrorMessage } from '@/lib/axios';
import { DataTable, ErrorState, Modal } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';

export default function AdminTestimonialsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const query = useQuery({ queryKey: ['admin-testimonials'], queryFn: testimonialService.adminList });
  const { register, handleSubmit, reset } = useForm({ defaultValues: { name: '', review: '' } });
  const create = useMutation({
    mutationFn: (v: any) => testimonialService.create(v),
    onSuccess: () => {
      toast.success('Created');
      setOpen(false);
      reset();
      qc.invalidateQueries({ queryKey: ['admin-testimonials'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  const toggle = useMutation({
    mutationFn: (id: string) => testimonialService.toggle(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-testimonials'] }),
  });
  const remove = useMutation({
    mutationFn: (id: string) => testimonialService.remove(id),
    onSuccess: () => {
      toast.success('Deleted');
      qc.invalidateQueries({ queryKey: ['admin-testimonials'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Testimonials</h1>
        <Button onClick={() => setOpen(true)}>New</Button>
      </div>
      {query.isPending && <p className="text-sm text-slate-500" role="status">Loading…</p>}
      {query.isError && <ErrorState message="Unable to load." onRetry={() => query.refetch()} />}
      {query.data && (
        <DataTable
          rows={query.data}
          keyOf={(r) => r.id}
          emptyTitle="No testimonials yet"
          columns={[
            { header: 'Name', render: (r) => r.name },
            { header: 'Review', render: (r) => <span className="line-clamp-2 max-w-xs">{r.review}</span> },
            {
              header: 'Actions',
              render: (r) => (
                <div className="flex gap-1">
                  <button className="rounded-md border border-border px-2 py-1 text-xs" onClick={() => toggle.mutate(r.id)}>Toggle</button>
                  <button className="rounded-md border border-red-200 px-2 py-1 text-xs text-danger" onClick={() => { if (confirm('Delete?')) remove.mutate(r.id); }}>Delete</button>
                </div>
              ),
            },
          ]}
        />
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="New Testimonial">
        <form className="space-y-3" onSubmit={handleSubmit((v) => create.mutate(v))}>
          <Input label="Name" required {...register('name')} />
          <Textarea label="Review" required {...register('review')} />
          <Button type="submit" className="w-full" loading={create.isPending}>Create</Button>
        </form>
      </Modal>
    </div>
  );
}
