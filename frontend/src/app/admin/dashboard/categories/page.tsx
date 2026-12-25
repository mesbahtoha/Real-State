'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { categoryService } from '@/services/category.service';
import { categorySchema } from '@/schemas/category.schema';
import { apiErrorMessage } from '@/lib/axios';
import { DataTable, ErrorState, Modal } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Badge } from '@/components/ui/Card';

export default function AdminCategoriesPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const query = useQuery({ queryKey: ['admin-categories'], queryFn: categoryService.adminList });
  const { register, handleSubmit, reset, formState } = useForm<any>({ resolver: zodResolver(categorySchema), defaultValues: { isActive: true, sortOrder: 0 } });
  const create = useMutation({
    mutationFn: (v: any) => categoryService.create(v),
    onSuccess: () => {
      toast.success('Category created');
      setOpen(false);
      reset();
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  const toggle = useMutation({
    mutationFn: (id: string) => categoryService.toggle(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-categories'] }),
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: (id: string) => categoryService.remove(id),
    onSuccess: () => {
      toast.success('Category deleted');
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Categories</h1>
        <Button onClick={() => setOpen(true)}>New Category</Button>
      </div>
      {query.isPending && <p className="text-sm text-slate-500" role="status">Loading…</p>}
      {query.isError && <ErrorState message="Unable to load categories." onRetry={() => query.refetch()} />}
      {query.data && (
        <DataTable
          rows={query.data}
          keyOf={(r) => r.id}
          emptyTitle="No categories yet"
          columns={[
            { header: 'Name', render: (r) => <span className="font-medium">{r.name}</span> },
            { header: 'Slug', render: (r) => <span className="font-mono text-xs">{r.slug}</span> },
            { header: 'Properties', render: (r) => r._count?.properties ?? 0 },
            { header: 'Status', render: (r) => <Badge className={r.isActive ? 'bg-green-100 text-green-700' : 'bg-surface text-slate-500'}>{r.isActive ? 'Active' : 'Inactive'}</Badge> },
            {
              header: 'Actions',
              render: (r) => (
                <div className="flex gap-1">
                  <button className="rounded-md border border-border px-2 py-1 text-xs" onClick={() => toggle.mutate(r.id)}>Toggle</button>
                  <button className="rounded-md border border-red-200 px-2 py-1 text-xs text-danger" onClick={() => { if (confirm(`Delete "${r.name}"?`)) remove.mutate(r.id); }}>Delete</button>
                </div>
              ),
            },
          ]}
        />
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="New Category">
        <form
          className="space-y-3"
          onSubmit={handleSubmit((v) => create.mutate(v))}
        >
          <Input label="Name" required error={formState.errors.name?.message as string} {...register('name')} />
          <Textarea label="Description" {...register('description')} />
          <Input label="Image URL" {...register('imageUrl')} />
          <Button type="submit" className="w-full" loading={create.isPending}>Create</Button>
        </form>
      </Modal>
    </div>
  );
}
