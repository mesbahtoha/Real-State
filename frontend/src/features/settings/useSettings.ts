'use client';

import { useQuery } from '@tanstack/react-query';
import { settingsService } from '@/services/cms.service';
import { STALE } from '@/lib/constants';

export function usePublicSettingsQuery() {
  return useQuery({ queryKey: ['settings'], queryFn: settingsService.public, staleTime: STALE.long });
}
