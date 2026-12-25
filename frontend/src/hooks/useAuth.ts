'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';

export function useAuth() {
  const { admin, isAuthenticated, setAdmin, clearAuth, isLoading, setLoading } = useAuthStore();
  const query = useQuery({
    queryKey: ['auth-me'],
    queryFn: authService.me,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (query.data) setAdmin(query.data);
    else if (query.isError) {
      clearAuth();
      setLoading(false);
    }
  }, [query.data, query.isError, setAdmin, clearAuth, setLoading]);

  return { admin, isAuthenticated, isLoading: isLoading && query.isPending, refetch: query.refetch };
}
