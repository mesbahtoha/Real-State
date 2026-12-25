'use client';

import { useQuery } from '@tanstack/react-query';
import { locationService } from '@/services/location.service';
import { STALE } from '@/lib/constants';

export function useDivisionsQuery() {
  return useQuery({ queryKey: ['divisions'], queryFn: locationService.divisions, staleTime: STALE.long });
}
export function useDistrictsQuery(divisionId?: string) {
  return useQuery({
    queryKey: ['districts', divisionId],
    queryFn: () => locationService.districts(divisionId!),
    enabled: !!divisionId,
    staleTime: STALE.long,
  });
}
export function useUpazilasQuery(districtId?: string) {
  return useQuery({
    queryKey: ['upazilas', districtId],
    queryFn: () => locationService.upazilas(districtId!),
    enabled: !!districtId,
    staleTime: STALE.long,
  });
}
export function useAreasQuery(upazilaId?: string) {
  return useQuery({
    queryKey: ['areas', upazilaId],
    queryFn: () => locationService.areas(upazilaId!),
    enabled: !!upazilaId,
    staleTime: STALE.long,
  });
}
