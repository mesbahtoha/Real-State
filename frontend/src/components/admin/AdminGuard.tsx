'use client';

import { useEffect, useState, type ReactNode } from 'react';
import axios from 'axios';
import { LoaderCircle } from 'lucide-react';
import { ErrorState } from '@/components/ui/ErrorState';
import { useSessionQuery } from '@/features/auth/useAuth';
import { useT } from '@/i18n/client';
import { apiErrorMessage } from '@/lib/axios';

/** Hides the admin screens until the session is known. The API checks every request itself. */
export function AdminGuard({ children }: { children: ReactNode }) {
  const { data, error, isPending, isFetching, refetch } = useSessionQuery();
  // The API client is already loading the sign-in page.
  const signedOut = axios.isAxiosError(error) && error.response?.status === 401;

  if (data) return children;
  if (isPending || isFetching || signedOut) return <Checking />;
  // The API is down, which says nothing about whether the admin is signed in.
  return (
    <div className="mx-auto max-w-lg px-5 py-24">
      <ErrorState message={apiErrorMessage(error)} onRetry={() => refetch()} />
    </div>
  );
}

function Checking() {
  const t = useT();
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div role="status" className="flex min-h-dvh flex-col items-center justify-center gap-3 px-5 text-center text-ink-soft">
      <p className="flex items-center gap-3">
        <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> {t('Checking your session')}
      </p>
      {slow && <p>{t('This is taking longer than usual. The server may be waking up.')}</p>}
    </div>
  );
}
