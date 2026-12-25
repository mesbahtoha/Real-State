'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import axios from 'axios';
import { LoaderCircle } from 'lucide-react';
import { ErrorState } from '@/components/ui/ErrorState';
import { useSessionQuery } from '@/features/auth/useAuth';
import { useT } from '@/i18n/client';
import { apiErrorMessage } from '@/lib/axios';

/** Hides the admin screens until the session is known. The API checks every request itself. */
export function AdminGuard({ children }: { children: ReactNode }) {
  const t = useT();
  const router = useRouter();
  const { data, error, isPending, refetch } = useSessionQuery();
  const signedOut = axios.isAxiosError(error) && error.response?.status === 401;

  useEffect(() => {
    if (signedOut) router.replace('/admin/login');
  }, [signedOut, router]);

  if (data) return children;
  if (isPending || signedOut) {
    return (
      <div role="status" className="flex min-h-dvh items-center justify-center gap-3 text-ink-soft">
        <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> {t('Checking your session')}
      </div>
    );
  }
  // The API is down, which says nothing about whether the admin is signed in.
  return (
    <div className="mx-auto max-w-lg px-5 py-24">
      <ErrorState message={apiErrorMessage(error)} onRetry={() => refetch()} />
    </div>
  );
}
