'use client';

import { useState, type ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useDark } from '@/components/layout/Preferences';
import { useT } from '@/i18n/client';
import { createQueryClient } from '@/lib/query-client';

/** Client state for the admin area. Public pages are rendered on the server and do not need it. */
export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);
  const dark = useDark();
  const t = useT();
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster theme={dark ? 'dark' : 'light'} richColors position="top-right" containerAriaLabel={t('Notifications')} />
    </QueryClientProvider>
  );
}
