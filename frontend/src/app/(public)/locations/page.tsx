import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyState, PageIntro } from '@/components/ui/Feedback';
import { getLocationTree } from '@/lib/server-api';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Locations',
  description: 'Browse properties by division and district across Bangladesh.',
  alternates: { canonical: '/locations' },
};

export default async function LocationsPage() {
  const divisions = await getLocationTree();
  return (
    <>
      <PageIntro title="Locations">Choose a district. The number is how many properties are listed there today.</PageIntro>
      <div className="page py-12">
        {divisions.length ? (
          <div className="columns-1 gap-12 sm:columns-2 lg:columns-3">
            {divisions.map((d) => (
              <section key={d.id} aria-labelledby={`div-${d.slug}`} className="mb-10 break-inside-avoid">
                <h2 id={`div-${d.slug}`} className="display border-b-[3px] border-sun pb-2 text-2xl">
                  {d.name}
                </h2>
                <ul>
                  {d.districts.map((x) => (
                    <li key={x.id} className="border-b border-line">
                      <Link href={`/locations/${x.slug}`} className="flex justify-between gap-4 py-2.5 font-medium hover:text-pond">
                        {x.name}
                        <span className={x.propertyCount ? 'font-semibold' : 'text-ink-soft'}>{x.propertyCount ?? 0}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <EmptyState title="No locations yet" description="Browse all listings instead." />
        )}
      </div>
    </>
  );
}
