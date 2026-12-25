'use client';

import { useQuery } from '@tanstack/react-query';
import { locationService } from '@/services/location.service';
import { LocationCrud } from '@/components/admin/LocationCrud';
import { ErrorState } from '@/components/ui/Feedback';

export default function DistrictsPage() {
  const divisions = useQuery({ queryKey: ['divisions'], queryFn: locationService.divisions });
  if (divisions.isPending) return <p className="text-sm text-slate-500" role="status">Loading…</p>;
  if (divisions.isError) return <ErrorState message="Unable to load." onRetry={() => divisions.refetch()} />;
  // Districts are per-division; show first division's districts with a division picker
  return <DistrictsInner divisions={divisions.data ?? []} />;
}

import { useState } from 'react';
import { Select } from '@/components/ui/Select';

function DistrictsInner({ divisions }: { divisions: Array<{ id: string; name: string }> }) {
  const [divId, setDivId] = useState(divisions[0]?.id ?? '');
  const list = useQuery({
    queryKey: ['districts', divId],
    queryFn: () => locationService.districts(divId),
    enabled: !!divId,
  });
  return (
    <div className="space-y-4">
      <Select label="Division" value={divId} onChange={(e) => setDivId(e.target.value)} options={divisions.map((d) => ({ label: d.name, value: d.id }))} />
      <LocationCrud
        title="Districts"
        parentLabel="Division"
        parentField="divisionId"
        parentOptions={divisions.map((d) => ({ label: d.name, value: d.id }))}
        list={list.data}
        onCreate={(v) => locationService.createDistrict({ ...v, divisionId: v.divisionId || divId })}
        onDelete={(id) => locationService.deleteDistrict(id)}
      />
    </div>
  );
}
