import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'About', description: 'About our real estate company.' };

const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

export default async function AboutPage() {
  let settings: any = {};
  try {
    const r = await fetch(`${base}/settings`, { next: { revalidate: 600 } });
    if (r.ok) settings = (await r.json()).data ?? {};
  } catch {
    settings = {};
  }
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold">{settings.siteTitle ?? 'About Us'}</h1>
      <p className="mt-3 leading-7 text-slate-600">{settings.siteDescription ?? 'We help you find verified properties across Bangladesh.'}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-white p-5">
          <h2 className="font-semibold">Our Mission</h2>
          <p className="mt-1 text-sm text-slate-500">Verified listings, transparent pricing, trusted service.</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-5">
          <h2 className="font-semibold">Contact</h2>
          <ul className="mt-1 space-y-1 text-sm text-slate-600">
            {settings.phone && <li>Phone: <a href={`tel:${settings.phone}`} className="text-primary">{settings.phone}</a></li>}
            {settings.email && <li>Email: <a href={`mailto:${settings.email}`} className="text-primary">{settings.email}</a></li>}
            {settings.address && <li>Address: {settings.address}</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
