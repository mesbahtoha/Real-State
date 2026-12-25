'use client';

import { useQuery } from '@tanstack/react-query';
import { categoryService } from '@/services/category.service';
import { STALE } from '@/lib/constants';

export function useCategoriesQuery() {
  return useQuery({ queryKey: ['categories'], queryFn: categoryService.list, staleTime: STALE.long });
}
export function useCategoryQuery(slug: string) {
  return useQuery({
    queryKey: ['category', slug],
    queryFn: () => categoryService.getBySlug(slug),
    enabled: !!slug,
    staleTime: STALE.long,
  });
}
