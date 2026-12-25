import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ListingPage } from '@/components/property/ListingPage';
import { getDistrict, getProperties, pageNumber } from '@/lib/server-api';

type Props = { params: Promise<{ district: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const district = await getDistrict((await params).district);
  if (!district) return { title: 'Location not found' };
  return {
    title: `Properties in ${district.name}`,
    description: `Flats, houses, land and commercial space in ${district.name}, ${district.division?.name} division.`,
    alternates: { canonical: `/locations/${district.slug}` },
  };
}

export default async function DistrictPage({ params, searchParams }: Props) {
  const { district: slug } = await params;
  const district = await getDistrict(slug);
  if (!district) notFound();
  const query = new URLSearchParams({ district: slug, page: String(pageNumber(await searchParams)), limit: '12' });
  const areas = (district.upazilas ?? []).flatMap((u) => u.areas ?? []);
  return (
    <ListingPage
      crumbs={[{ label: 'Locations', href: '/locations' }, { label: district.name }]}
      title={`Properties in ${district.name}`}
      intro={district.division && `${district.division.name} division`}
      result={await getProperties(query)}
      basePath={`/locations/${slug}`}
      filterHref={`/properties?district=${slug}`}
      empty={`No listings in ${district.name} right now`}
    >
      {!!areas.length && (
        <ul aria-label={`Areas in ${district.name}`} className="mt-5 flex flex-wrap gap-2">
          {areas.map((a) => (
            <li key={a.id}>
              <Link href={`/locations/${slug}/${a.slug}`} prefetch={false} className="block rounded bg-white px-3 py-1.5 font-medium hover:bg-sun">
                {a.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </ListingPage>
  );
}
