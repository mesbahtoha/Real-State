import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Breadcrumb } from '@/components/ui/Feedback';

const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  return { title: `${params.slug} | Categories` };
}

export default async function CategoryDetailsPage({ params, searchParams }: { params: { slug: string }; searchParams: Record<string, string> }) {
  const page = searchParams.page ?? '1';
  const [catRes, propsRes] = await Promise.all([
    fetch(`${base}/categories/${params.slug}`, { next: { revalidate: 300 } }),
    fetch(`${base}/categories/${params.slug}/properties?page=${page}&limit=12`, { next: { revalidate: 60 } }),
  ]);
  if (catRes.status === 404) notFound();
  const cat = catRes.ok ? (await catRes.json()).data : null;
  const props = propsRes.ok ? await propsRes.json() : { data: [], meta: { page: 1, totalPages: 1, total: 0 } };
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Categories', href: '/categories' }, { label: cat?.name ?? params.slug }]} />
      <h1 className="mt-2 text-2xl font-bold">{cat?.name}</h1>
      {cat?.description && <p className="mt-1 text-sm text-slate-500">{cat.description}</p>}
      <p className="mt-1 text-sm text-slate-500">{props.meta?.total ?? 0} properties</p>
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
      {!(props.data ?? []).length && <p className="mt-4 text-sm text-slate-500">No properties in this category yet.</p>}
    </div>
  );
}
