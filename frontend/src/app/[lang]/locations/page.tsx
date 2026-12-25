import type { Metadata } from 'next';
import { EmptyState, PageIntro } from '@/components/ui/Feedback';
import { Link } from '@/components/ui/Link';
import { getT } from '@/i18n/server';
import { pageMetadata } from '@/lib/metadata';
import { getLocationTree } from '@/lib/server-api';

export const revalidate = 300;
export const generateMetadata = (): Promise<Metadata> =>
  pageMetadata(null, '/locations', { title: 'Locations', description: 'Browse properties by division and district across Bangladesh.' });

export default async function LocationsPage() {
  const t = await getT();
  const divisions = await getLocationTree();
  return (
    <>
      <PageIntro title={t('Locations')}>{t('Choose a district. The number is how many properties are listed there today.')}</PageIntro>
      <div className="page py-12">
        {divisions.length ? (
          <div className="columns-1 gap-12 sm:columns-2 lg:columns-3">
            {divisions.map((d) => (
              <section key={d.id} aria-labelledby={`div-${d.slug}`} className="mb-10 break-inside-avoid">
                <h2 id={`div-${d.slug}`} className="display border-b-[3px] border-sun pb-2 text-2xl">
                  {t(d.name)}
                </h2>
                <ul>
                  {d.districts.map((x) => (
                    <li key={x.id} className="border-b border-line">
                      <Link href={`/locations/${x.slug}`} className="flex justify-between gap-4 py-2.5 font-medium hover:text-pond">
                        {t(x.name)}
                        <span className={x.propertyCount ? 'font-semibold' : 'text-ink-soft'}>{t(String(x.propertyCount ?? 0))}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <EmptyState title={t('No locations yet')} description={t('Browse all listings instead.')} />
        )}
      </div>
    </>
  );
}
