import type { Metadata } from 'next';
import { ButtonLink } from '@/components/ui/Button';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="page flex min-h-[70vh] flex-col items-start justify-center py-20">
      <h1 className="display text-title">Nothing at this address</h1>
      <p className="mt-3 max-w-lg text-lg text-ink-soft">The page may have moved, or the listing may have been taken down.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/properties">Browse properties</ButtonLink>
        <ButtonLink href="/" variant="outline">
          Go to the home page
        </ButtonLink>
      </div>
    </div>
  );
}
