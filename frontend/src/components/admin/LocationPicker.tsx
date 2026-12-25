'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Select } from '@/components/ui/Select';
import { locationService } from '@/services/location.service';
import type { Area } from '@/types/location';

const options = (rows?: Array<{ id: string; name: string }>) => (rows ?? []).map((r) => ({ label: r.name, value: r.id }));

/** Narrows down to one area. Only the area is saved; the rest is derived from it. */
export function LocationPicker({ area, value, onChange }: { area?: Area | null; value: string | null; onChange: (areaId: string | null) => void }) {
  const [division, setDivision] = useState(area?.upazila?.district?.divisionId ?? '');
  const [district, setDistrict] = useState(area?.upazila?.districtId ?? '');
  const [upazila, setUpazila] = useState(area?.upazilaId ?? '');
  const divisions = useQuery({ queryKey: ['admin-locations', 'division', ''], queryFn: locationService.divisions });
  const districts = useQuery({ queryKey: ['admin-locations', 'district', division], queryFn: () => locationService.districts(division), enabled: !!division });
  const upazilas = useQuery({ queryKey: ['admin-locations', 'upazila', district], queryFn: () => locationService.upazilas(district), enabled: !!district });
  const areas = useQuery({ queryKey: ['admin-locations', 'area', upazila], queryFn: () => locationService.areas(upazila), enabled: !!upazila });
  const noAreas = !!upazila && areas.data?.length === 0;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Select
        label="Division"
        placeholder="Choose a division"
        value={division}
        options={options(divisions.data)}
        onChange={(e) => {
          setDivision(e.target.value);
          setDistrict('');
          setUpazila('');
          onChange(null);
        }}
      />
      <Select
        label="District"
        placeholder="Choose a district"
        value={district}
        disabled={!division}
        options={options(districts.data)}
        onChange={(e) => {
          setDistrict(e.target.value);
          setUpazila('');
          onChange(null);
        }}
      />
      <Select
        label="Upazila"
        placeholder="Choose an upazila"
        value={upazila}
        disabled={!district}
        options={options(upazilas.data)}
        onChange={(e) => {
          setUpazila(e.target.value);
          onChange(null);
        }}
      />
      <Select
        label="Area"
        placeholder="Choose an area"
        value={value ?? ''}
        disabled={!upazila}
        options={options(areas.data)}
        hint={noAreas ? 'No areas here yet. Add one under Locations.' : 'Needed for the listing to appear in location searches.'}
        onChange={(e) => onChange(e.target.value || null)}
      />
    </div>
  );
}
