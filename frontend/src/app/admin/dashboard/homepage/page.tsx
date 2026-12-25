'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { homepageService } from '@/services/cms.service';
import { apiErrorMessage } from '@/lib/axios';
import { DataTable, ErrorState, Modal } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Badge } from '@/components/ui/Card';

export default function AdminHomepagePage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<any>(null);
  const query = useQuery({ queryKey: ['admin-homepage'], queryFn: homepageService.adminList });
  const [form, setForm] = useState<Record<string, any>>({});
  const update = useMutation({
    mutationFn: () => homepageService.updateSection(editing.sectionKey, form),
    onSuccess: () => {
      toast.success('Section updated');
      setEditing(null);
      qc.invalidateQueries({ queryKey: ['admin-homepage'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Homepage Sections</h1>
      {query.isPending && <p className="text-sm text-slate-500" role="status">Loading…</p>}
      {query.isError && <ErrorState message="Unable to load sections." onRetry={() => query.refetch()} />}
      {query.data && (
        <DataTable
          rows={query.data}
          keyOf={(r) => r.id}
          emptyTitle="No sections"
          columns={[
            { header: 'Key', render: (r) => <span className="font-mono text-xs">{r.sectionKey}</span> },
            { header: 'Title', render: (r) => r.title ?? '—' },
            { header: 'Enabled', render: (r) => <Badge className={r.isEnabled ? 'bg-green-100 text-green-700' : 'bg-surface text-slate-500'}>{r.isEnabled ? 'On' : 'Off'}</Badge> },
            { header: 'Order', render: (r) => r.sortOrder },
            {
              header: 'Actions',
              render: (r) => (
                <button className="rounded-md border border-border px-2 py-1 text-xs" onClick={() => { setEditing(r); setForm({ title: r.title ?? '', subtitle: r.subtitle ?? '', description: r.description ?? '', imageUrl: r.imageUrl ?? '', buttonText: r.buttonText ?? '', buttonUrl: r.buttonUrl ?? '', isEnabled: r.isEnabled, sortOrder: r.sortOrder }); }}>
                  Edit
                </button>
              ),
            },
          ]}
        />
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={`Edit ${editing?.sectionKey ?? ''}`}>
        <div className="space-y-3">
          <Input label="Title" value={form.title ?? ''} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input label="Subtitle" value={form.subtitle ?? ''} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
          <Textarea label="Description" value={form.description ?? ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label="Image URL" value={form.imageUrl ?? ''} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <Input label="Button Text" value={form.buttonText ?? ''} onChange={(e) => setForm({ ...form, buttonText: e.target.value })} />
            <Input label="Button URL" value={form.buttonUrl ?? ''} onChange={(e) => setForm({ ...form, buttonUrl: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input label="Sort Order" type="number" value={form.sortOrder ?? 0} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
            <label className="inline-flex items-center gap-1 text-sm"><input type="checkbox" checked={!!form.isEnabled} onChange={(e) => setForm({ ...form, isEnabled: e.target.checked })} className="accent-primary" /> Enabled</label>
          </div>
          <Button className="w-full" loading={update.isPending} onClick={() => update.mutate()}>Save</Button>
        </div>
      </Modal>
    </div>
  );
}
