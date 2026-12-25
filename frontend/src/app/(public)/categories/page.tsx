import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Categories', description: 'Browse properties by category.' };

const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

export default async function CategoriesPage() {
  let items: any[] = [];
  try {
    const r = await fetch(`${base}/categories`, { next: { revalidate: 600 } });
    if (r.ok) items = (await r.json()).data ?? [];
  } catch {
    items = [];
  }
  if (!items.length) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10">
        <h1 className="text-2xl font-bold">Categories</h1>
        <p className="mt-2 text-sm text-slate-500">No categories yet.</p>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-bold">Categories</h1>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((c: any) => (
          <Link key={c.id} href={`/categories/${c.slug}`} className="rounded-xl border border-border bg-white p-5 hover:border-primary">
            <h2 className="font-semibold">{c.name}</h2>
            {c.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{c.description}</p>}
            <p className="mt-2 text-sm text-primary">{c._count?.properties ?? 0} properties →</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
