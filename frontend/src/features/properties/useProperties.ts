'use client';

import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { propertyService } from '@/services/property.service';
import type { PropertyFilters } from '@/types/property';
import { STALE } from '@/lib/constants';

export function usePropertiesQuery(filters: PropertyFilters) {
  return useQuery({
    queryKey: ['properties', filters],
    queryFn: () => propertyService.list(filters),
    placeholderData: keepPreviousData,
    staleTime: STALE.short,
  });
}

export function usePropertyQuery(slug: string) {
  return useQuery({
    queryKey: ['property', slug],
    queryFn: () => propertyService.getBySlug(slug),
    enabled: !!slug,
    staleTime: STALE.short,
  });
}

export function useFeaturedProperties(limit = 8) {
  return useQuery({
    queryKey: ['featured-properties', limit],
    queryFn: () => propertyService.featured(limit),
    staleTime: STALE.medium,
  });
}

export function useLatestProperties(limit = 8) {
  return useQuery({
    queryKey: ['latest-properties', limit],
    queryFn: () => propertyService.latest(limit),
    staleTime: STALE.short,
  });
}

export function useCreatePropertyMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: propertyService.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['properties'] });
      qc.invalidateQueries({ queryKey: ['admin-properties'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
  });
}

export function useUpdatePropertyMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      propertyService.update(id, payload),
    onSuccess: (_d, v) => {
      qc.invalidateQueries({ queryKey: ['properties'] });
      qc.invalidateQueries({ queryKey: ['property'] });
      qc.invalidateQueries({ queryKey: ['admin-properties'] });
      qc.invalidateQueries({ queryKey: ['admin-property', v.id] });
    },
  });
}

export function useDeletePropertyMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => propertyService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['properties'] });
      qc.invalidateQueries({ queryKey: ['admin-properties'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
  });
}
