'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { faqService } from '@/services/cms.service';
import { apiErrorMessage } from '@/lib/axios';
import { DataTable, ErrorState, Modal } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';

export default function AdminFaqsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const query = useQuery({ queryKey: ['admin-faqs'], queryFn: faqService.adminList });
  const { register, handleSubmit, reset } = useForm({ defaultValues: { question: '', answer: '' } });
  const create = useMutation({
    mutationFn: (v: any) => faqService.create(v),
    onSuccess: () => {
      toast.success('Created');
      setOpen(false);
      reset();
      qc.invalidateQueries({ queryKey: ['admin-faqs'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  const toggle = useMutation({
    mutationFn: (id: string) => faqService.toggle(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-faqs'] }),
  });
  const remove = useMutation({
    mutationFn: (id: string) => faqService.remove(id),
    onSuccess: () => {
      toast.success('Deleted');
      qc.invalidateQueries({ queryKey: ['admin-faqs'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">FAQs</h1>
        <Button onClick={() => setOpen(true)}>New</Button>
      </div>
      {query.isPending && <p className="text-sm text-slate-500" role="status">Loading…</p>}
      {query.isError && <ErrorState message="Unable to load." onRetry={() => query.refetch()} />}
      {query.data && (
        <DataTable
          rows={query.data}
          keyOf={(r) => r.id}
          emptyTitle="No FAQs yet"
          columns={[
            { header: 'Question', render: (r) => <span className="max-w-xs truncate">{r.question}</span> },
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
      <Modal open={open} onClose={() => setOpen(false)} title="New FAQ">
        <form className="space-y-3" onSubmit={handleSubmit((v) => create.mutate(v))}>
          <Input label="Question" required {...register('question')} />
          <Textarea label="Answer" required {...register('answer')} />
          <Button type="submit" className="w-full" loading={create.isPending}>Create</Button>
        </form>
      </Modal>
    </div>
  );
}
