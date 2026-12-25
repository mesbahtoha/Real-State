'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSessionQuery } from '@/features/auth/useAuth';
import { useAuthStore } from '@/stores/auth.store';

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const setAdmin = useAuthStore((s) => s.setAdmin);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const query = useSessionQuery(true);

  useEffect(() => {
    if (query.data) setAdmin(query.data);
    else if (query.isError) {
      clearAuth();
      router.replace('/admin/login');
    }
  }, [query.data, query.isError, setAdmin, clearAuth, router]);

  if (query.isPending) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-slate-500" role="status">Checking session…</div>;
  }
  if (query.isError) return null;
  return <>{children}</>;
}
