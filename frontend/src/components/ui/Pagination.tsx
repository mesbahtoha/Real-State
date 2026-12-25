import { buttonClass } from './Button';
import { Link } from './Link';
import { getT } from '@/i18n/server';

/** Plain links, so pages can be opened in new tabs, shared and crawled. */
export async function PageLinks({ page, totalPages, hrefFor }: { page: number; totalPages: number; hrefFor: (page: number) => string }) {
  if (totalPages <= 1) return null;
  const t = await getT();
  return (
    <nav aria-label={t('Pages of results')} className="flex items-center justify-between gap-4 border-t border-line pt-6">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" className={buttonClass('outline')}>
          {t('Previous')}
        </Link>
      ) : (
        <span className="w-24" />
      )}
      <p className="text-ink-soft">
        {t(`Page ${page} of ${totalPages}`)}
      </p>
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} rel="next" className={buttonClass('outline')}>
          {t('Next')}
        </Link>
      ) : (
        <span className="w-24" />
      )}
    </nav>
  );
}
