import { ButtonLink } from '@/components/ui/Button';
import { getT } from '@/i18n/server';

export default async function NotFound() {
  const t = await getT();
  return (
    <div className="page flex min-h-[70vh] flex-col items-start justify-center py-20">
      <h1 className="display text-title">{t('Nothing at this address')}</h1>
      <p className="mt-3 max-w-lg text-lg text-ink-soft">{t('The page may have moved, or the listing may have been taken down.')}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/properties">{t('Browse properties')}</ButtonLink>
        <ButtonLink href="/" variant="outline">
          {t('Go to the home page')}
        </ButtonLink>
      </div>
    </div>
  );
}
