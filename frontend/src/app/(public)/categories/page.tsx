import type { Metadata } from 'next';
import Link from 'next/link';
import { SmartImage } from '@/components/ui/SmartImage';
import { EmptyState, PageIntro } from '@/components/ui/Feedback';
import { getCategories } from '@/lib/server-api';
import { plural } from '@/lib/utils';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Categories',
  description: 'Browse residential, commercial, luxury and land listings.',
  alternates: { canonical: '/categories' },
};

export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <>
      <PageIntro title="Categories">Start with the kind of property you need.</PageIntro>
      <div className="page py-12">
        {categories.length ? (
          <ul className="border-t border-line">
            {categories.map((c) => (
              <li key={c.id} className="border-b border-line">
                <Link href={`/categories/${c.slug}`} prefetch className="group flex items-center gap-6 py-6">
                  {c.imageUrl && (
                    <span className="relative hidden h-24 w-36 shrink-0 overflow-hidden rounded-md bg-mist-deep sm:block">
                      <SmartImage src={c.imageUrl} alt="" fill sizes="144px" className="object-cover" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="display block text-3xl group-hover:text-pond sm:text-4xl">{c.name}</span>
                    {c.description && <span className="mt-1 block max-w-xl text-ink-soft">{c.description}</span>}
                  </span>
                  <span className="shrink-0 font-semibold">{plural(c._count?.properties ?? 0, 'property', 'properties')}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No categories yet" description="Browse all listings instead." />
        )}
      </div>
    </>
  );
}
