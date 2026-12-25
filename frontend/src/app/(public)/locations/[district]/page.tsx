import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumb } from '@/components/ui/Feedback';

const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

export async function generateMetadata({ params }: { params: { district: string } }): Promise<Metadata> {
  return { title: `${params.district} properties`, description: `Properties in ${params.district}.` };
}

export default async function DistrictPage({ params, searchParams }: { params: { district: string }; searchParams: Record<string, string> }) {
  const page = searchParams.page ?? '1';
  const [dist, props] = await Promise.all([
    fetch(`${base}/locations/districts/${params.district}`, { next: { revalidate: 300 } }).then(async (r) => {
      if (r.status === 404) return null;
      return r.ok ? (await r.json()).data : null;
    }).catch(() => null),
    fetch(`${base}/properties?district=${params.district}&page=${page}&limit=12`, { next: { revalidate: 60 } }).then((r) => r.json()).catch(() => ({ data: [], meta: { total: 0 } })),
  ]);
  if (!dist) notFound();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Locations', href: '/locations' }, { label: dist.name }]} />
      <h1 className="mt-2 text-2xl font-bold">{dist.name} Properties</h1>
      <p className="mt-1 text-sm text-slate-500">{props.meta?.total ?? 0} properties</p>
      {!!dist.upazilas?.length && (
        <div className="mt-4 flex flex-wrap gap-2">
          {dist.upazilas.map((u: any) => (
            <Link key={u.id} href={`/properties?upazila=${u.slug}`} className="rounded-full border border-border bg-white px-3 py-1 text-sm hover:border-primary">
              {u.name}
            </Link>
          ))}
        </div>
      )}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {(props.data ?? []).map((p: any) => (
          <Link key={p.id} href={`/properties/${p.slug}`} className="overflow-hidden rounded-xl border border-border bg-white hover:shadow">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.images?.[0]?.url ? <img src={p.images[0].url} alt={p.title} className="aspect-[4/3] w-full object-cover" loading="lazy" /> : <div className="flex aspect-[4/3] items-center justify-center bg-slate-100 text-sm text-slate-400">No image</div>}
            <div className="p-4">
              <p className="font-bold text-primary">৳ {Number(p.price ?? 0).toLocaleString('en-IN')}</p>
              <p className="line-clamp-1 font-semibold">{p.title}</p>
            </div>
          </Link>
        ))}
      </div>
      {!(props.data ?? []).length && <p className="mt-4 text-sm text-slate-500">No properties in {dist.name} yet.</p>}
    </div>
  );
}
