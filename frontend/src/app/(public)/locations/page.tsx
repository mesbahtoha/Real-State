import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Locations', description: 'Browse properties by location.' };

const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

export default async function LocationsPage() {
  let divisions: any[] = [];
  try {
    const r = await fetch(`${base}/locations/divisions`, { next: { revalidate: 600 } });
    if (r.ok) divisions = (await r.json()).data ?? [];
  } catch {
    divisions = [];
  }
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-2xl font-bold">Locations</h1>
      <p className="mt-1 text-sm text-slate-500">Explore properties across Bangladesh.</p>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {divisions.map((d: any) => (
          <div key={d.id} className="rounded-xl border border-border bg-white p-5">
            <h2 className="font-semibold">{d.name}</h2>
            <Link href={`/locations/${d.slug}`} className="mt-1 inline-block text-sm text-primary hover:underline">
              View districts →
            </Link>
          </div>
        ))}
      </div>
      {!divisions.length && <p className="mt-4 text-sm text-slate-500">No locations yet.</p>}
    </div>
  );
}
