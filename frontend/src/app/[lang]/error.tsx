'use client';

import { useEffect } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { useT } from '@/i18n/client';

export default function PublicError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT();
  useEffect(() => console.error(error), [error]);
  return (
    <div className="page flex min-h-[60vh] flex-col items-start justify-center py-20">
      <h1 className="display text-title">{t('This page could not load')}</h1>
      <p className="mt-3 max-w-lg text-lg text-ink-soft">{t('Our listings service did not answer. Try again in a moment.')}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={reset}>{t('Try again')}</Button>
        <ButtonLink href="/contact" variant="outline">
          {t('Contact us')}
        </ButtonLink>
      </div>
    </div>
  );
}
