'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';

export function useLoginMutation() {
  const setAdmin = useAuthStore((s) => s.setAdmin);
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => authService.login(email, password),
    onSuccess: (res) => setAdmin(res.admin),
  });
}

export function useSessionQuery(enabled = true) {
  return useQuery({
    queryKey: ['auth-me'],
    queryFn: authService.me,
    enabled,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogoutMutation() {
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: authService.logout,
    onSettled: () => {
      clearAuth();
      qc.clear();
    },
  });
}
