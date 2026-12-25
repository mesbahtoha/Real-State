import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ListingPage } from '@/components/property/ListingPage';
import { Link } from '@/components/ui/Link';
import { getT } from '@/i18n/server';
import { pageMetadata } from '@/lib/metadata';
import { getDistrict, getProperties, pageNumber } from '@/lib/server-api';

type Props = { params: Promise<{ district: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getT();
  const district = await getDistrict((await params).district);
  if (!district) return { title: t('Location not found') };
  const name = t(district.name);
  return pageMetadata(null, `/locations/${district.slug}`, {
    title: t('Properties in {name}', { name }),
    description: t('Flats, houses, land and commercial space in {name}, {division} division.', { name, division: t(district.division?.name ?? '') }),
  });
}

export default async function DistrictPage({ params, searchParams }: Props) {
  const t = await getT();
  const { district: slug } = await params;
  const district = await getDistrict(slug);
  if (!district) notFound();
  const query = new URLSearchParams({ district: slug, page: String(pageNumber(await searchParams)), limit: '12' });
  const name = t(district.name);
  const areas = (district.upazilas ?? []).flatMap((u) => u.areas ?? []);
  return (
    <ListingPage
      crumbs={[{ label: t('Locations'), href: '/locations' }, { label: name }]}
      title={t('Properties in {name}', { name })}
      intro={district.division && t('{name} division', { name: t(district.division.name) })}
      result={await getProperties(query)}
      basePath={`/locations/${slug}`}
      filterHref={`/properties?district=${slug}`}
      empty={t('No listings in {name} right now', { name })}
    >
      {!!areas.length && (
        <ul aria-label={t('Areas in {name}', { name })} className="mt-5 flex flex-wrap gap-2">
          {areas.map((a) => (
            <li key={a.id}>
              <Link href={`/locations/${slug}/${a.slug}`} prefetch={false} className="block rounded bg-surface px-3 py-1.5 font-medium hover:bg-sun hover:text-onsun">
                {t(a.name)}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </ListingPage>
  );
}
