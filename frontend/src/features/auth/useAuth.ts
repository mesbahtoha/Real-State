'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';

const SESSION = ['session'];

export function useLoginMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => authService.login(email, password),
    onSuccess: ({ admin }) => {
      qc.clear();
      qc.setQueryData(SESSION, admin);
    },
  });
}

export function useSessionQuery() {
  return useQuery({ queryKey: SESSION, queryFn: authService.me, retry: false, staleTime: 5 * 60_000 });
}

export function useLogoutMutation() {
  return useMutation({ mutationFn: authService.logout });
}
