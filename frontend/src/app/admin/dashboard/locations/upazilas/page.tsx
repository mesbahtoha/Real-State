'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { locationService } from '@/services/location.service';
import { LocationCrud } from '@/components/admin/LocationCrud';
import { ErrorState } from '@/components/ui/Feedback';
import { Select } from '@/components/ui/Select';

export default function UpazilasPage() {
  const divisions = useQuery({ queryKey: ['divisions'], queryFn: locationService.divisions });
  const [divId, setDivId] = useState('');
  const [distId, setDistId] = useState('');
  const districts = useQuery({ queryKey: ['districts', divId], queryFn: () => locationService.districts(divId), enabled: !!divId });
  const list = useQuery({ queryKey: ['upazilas', distId], queryFn: () => locationService.upazilas(distId), enabled: !!distId });
  if (divisions.isPending) return <p className="text-sm text-slate-500" role="status">Loading…</p>;
  if (divisions.isError) return <ErrorState message="Unable to load." onRetry={() => divisions.refetch()} />;
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Upazilas</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        <Select label="Division" value={divId} onChange={(e) => { setDivId(e.target.value); setDistId(''); }} placeholder="Select division" options={(divisions.data ?? []).map((d: any) => ({ label: d.name, value: d.id }))} />
        <Select label="District" value={distId} onChange={(e) => setDistId(e.target.value)} placeholder="Select district" options={(districts.data ?? []).map((d: any) => ({ label: d.name, value: d.id }))} />
      </div>
      {!!distId && (
        <LocationCrud
          title="Upazilas"
          parentLabel="District"
          parentField="districtId"
          parentOptions={(districts.data ?? []).map((d: any) => ({ label: d.name, value: d.id }))}
          list={list.data}
          onCreate={(v) => locationService.createUpazila({ ...v, districtId: v.districtId || distId })}
          onDelete={(id) => locationService.deleteUpazila(id)}
        />
      )}
      {!distId && <p className="text-sm text-slate-500">Select a district to manage upazilas.</p>}
    </div>
  );
}
