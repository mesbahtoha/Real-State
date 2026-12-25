'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { locationService } from '@/services/location.service';
import { LocationCrud } from '@/components/admin/LocationCrud';
import { ErrorState } from '@/components/ui/Feedback';
import { Select } from '@/components/ui/Select';

export default function AreasPage() {
  const divisions = useQuery({ queryKey: ['divisions'], queryFn: locationService.divisions });
  const [divId, setDivId] = useState('');
  const [distId, setDistId] = useState('');
  const [upId, setUpId] = useState('');
  const districts = useQuery({ queryKey: ['districts', divId], queryFn: () => locationService.districts(divId), enabled: !!divId });
  const upazilas = useQuery({ queryKey: ['upazilas', distId], queryFn: () => locationService.upazilas(distId), enabled: !!distId });
  const list = useQuery({ queryKey: ['areas', upId], queryFn: () => locationService.areas(upId), enabled: !!upId });
  if (divisions.isPending) return <p className="text-sm text-slate-500" role="status">Loading…</p>;
  if (divisions.isError) return <ErrorState message="Unable to load." onRetry={() => divisions.refetch()} />;
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Areas</h1>
      <div className="grid gap-3 sm:grid-cols-3">
        <Select label="Division" value={divId} onChange={(e) => { setDivId(e.target.value); setDistId(''); setUpId(''); }} placeholder="Select" options={(divisions.data ?? []).map((d: any) => ({ label: d.name, value: d.id }))} />
        <Select label="District" value={distId} onChange={(e) => { setDistId(e.target.value); setUpId(''); }} placeholder="Select" options={(districts.data ?? []).map((d: any) => ({ label: d.name, value: d.id }))} />
        <Select label="Upazila" value={upId} onChange={(e) => setUpId(e.target.value)} placeholder="Select" options={(upazilas.data ?? []).map((d: any) => ({ label: d.name, value: d.id }))} />
      </div>
      {!!upId && (
        <LocationCrud
          title="Areas"
          parentLabel="Upazila"
          parentField="upazilaId"
          parentOptions={(upazilas.data ?? []).map((d: any) => ({ label: d.name, value: d.id }))}
          list={list.data}
          onCreate={(v) => locationService.createArea({ ...v, upazilaId: v.upazilaId || upId })}
          onDelete={(id) => locationService.deleteArea(id)}
        />
      )}
      {!upId && <p className="text-sm text-slate-500">Select an upazila to manage areas.</p>}
    </div>
  );
}
