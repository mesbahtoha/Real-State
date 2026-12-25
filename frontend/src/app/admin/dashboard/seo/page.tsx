'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { seoService } from '@/services/cms.service';
import { apiErrorMessage } from '@/lib/axios';
import { DataTable, ErrorState, Modal } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';

export default function AdminSeoPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const query = useQuery({ queryKey: ['admin-seo'], queryFn: seoService.adminList });
  const update = useMutation({
    mutationFn: () => seoService.update(editing.pageKey, form),
    onSuccess: () => {
      toast.success('SEO updated');
      setEditing(null);
      qc.invalidateQueries({ queryKey: ['admin-seo'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">SEO Settings</h1>
      {query.isPending && <p className="text-sm text-slate-500" role="status">Loading…</p>}
      {query.isError && <ErrorState message="Unable to load SEO." onRetry={() => query.refetch()} />}
      {query.data && (
        <DataTable
          rows={query.data}
          keyOf={(r) => r.id}
          emptyTitle="No SEO settings"
          columns={[
            { header: 'Page', render: (r) => <span className="font-mono text-xs">{r.pageKey}</span> },
            { header: 'Meta Title', render: (r) => <span className="max-w-xs truncate">{r.metaTitle ?? '—'}</span> },
            {
              header: 'Actions',
              render: (r) => (
                <button className="rounded-md border border-border px-2 py-1 text-xs" onClick={() => { setEditing(r); setForm({ metaTitle: r.metaTitle ?? '', metaDescription: r.metaDescription ?? '', keywords: r.keywords ?? '', ogImage: r.ogImage ?? '' }); }}>
                  Edit
                </button>
              ),
            },
          ]}
        />
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={`SEO — ${editing?.pageKey ?? ''}`}>
        <div className="space-y-3">
          <Input label="Meta Title" value={form.metaTitle ?? ''} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} />
          <Textarea label="Meta Description" value={form.metaDescription ?? ''} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} />
          <Input label="Keywords" value={form.keywords ?? ''} onChange={(e) => setForm({ ...form, keywords: e.target.value })} />
          <Input label="OG Image" value={form.ogImage ?? ''} onChange={(e) => setForm({ ...form, ogImage: e.target.value })} />
          <Button className="w-full" loading={update.isPending} onClick={() => update.mutate()}>Save</Button>
        </div>
      </Modal>
    </div>
  );
}
