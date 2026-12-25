'use client';

import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/analytics.service';

export function useDashboardQuery() {
  return useQuery({ queryKey: ['admin-dashboard'], queryFn: analyticsService.dashboard });
}
export function useAnalyticsOverviewQuery() {
  return useQuery({ queryKey: ['admin-analytics'], queryFn: analyticsService.overview });
}
