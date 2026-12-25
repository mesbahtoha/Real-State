import Link from 'next/link';
import { buttonClass } from './Button';

/** Plain links, so pages can be opened in new tabs, shared and crawled. */
export function PageLinks({ page, totalPages, hrefFor }: { page: number; totalPages: number; hrefFor: (page: number) => string }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pages of results" className="flex items-center justify-between gap-4 border-t border-line pt-6">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" className={buttonClass('outline')}>
          Previous
        </Link>
      ) : (
        <span className="w-24" />
      )}
      <p className="text-ink-soft">
        Page {page} of {totalPages}
      </p>
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} rel="next" className={buttonClass('outline')}>
          Next
        </Link>
      ) : (
        <span className="w-24" />
      )}
    </nav>
  );
}
