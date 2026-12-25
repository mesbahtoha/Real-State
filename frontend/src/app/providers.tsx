'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useT } from '@/i18n/client';
import { createQueryClient } from '@/lib/query-client';

/** The library's own red and green are too pale to read easily on their light backgrounds. */
const TOAST_TEXT = { '--error-text': 'rgb(var(--flame))', '--success-text': 'rgb(var(--pond))' } as CSSProperties;

/** Client state for the admin area. Public pages are rendered on the server and do not need it. */
export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);
  const t = useT();
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster theme="light" style={TOAST_TEXT} richColors position="top-right" containerAriaLabel={t('Notifications')} />
    </QueryClientProvider>
  );
}
