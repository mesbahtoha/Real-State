'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { settingsService } from '@/services/cms.service';
import { apiErrorMessage } from '@/lib/axios';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { ErrorState } from '@/components/ui/Feedback';

export default function AdminSettingsPage() {
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ['admin-settings'], queryFn: settingsService.public });
  const [form, setForm] = useState<Record<string, any> | null>(null);
  const current = form ?? query.data ?? {};
  const update = useMutation({
    mutationFn: () => settingsService.update(form ?? {}),
    onSuccess: () => {
      toast.success('Settings updated');
      setForm(null);
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
      qc.invalidateQueries({ queryKey: ['settings'] });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  if (query.isPending) return <p className="text-sm text-slate-500" role="status">Loading…</p>;
  if (query.isError) return <ErrorState message="Unable to load settings." onRetry={() => query.refetch()} />;
  const set = (k: string, v: string) => setForm({ ...current, [k]: v });
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-xl font-bold">Website Settings</h1>
      <div className="space-y-3 rounded-xl border border-border bg-white p-4">
        <Input label="Site Name" value={current.siteName ?? ''} onChange={(e) => set('siteName', e.target.value)} />
        <Input label="Logo URL" value={current.logoUrl ?? ''} onChange={(e) => set('logoUrl', e.target.value)} />
        <Input label="Site Title" value={current.siteTitle ?? ''} onChange={(e) => set('siteTitle', e.target.value)} />
        <Textarea label="Site Description" value={current.siteDescription ?? ''} onChange={(e) => set('siteDescription', e.target.value)} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input label="Phone" value={current.phone ?? ''} onChange={(e) => set('phone', e.target.value)} />
          <Input label="WhatsApp" value={current.whatsappNumber ?? ''} onChange={(e) => set('whatsappNumber', e.target.value)} />
          <Input label="Email" value={current.email ?? ''} onChange={(e) => set('email', e.target.value)} />
          <Input label="Opening Hours" value={current.openingHours ?? ''} onChange={(e) => set('openingHours', e.target.value)} />
        </div>
        <Input label="Address" value={current.address ?? ''} onChange={(e) => set('address', e.target.value)} />
        <Button loading={update.isPending} disabled={!form} onClick={() => update.mutate()}>Save Settings</Button>
      </div>
    </div>
  );
}
