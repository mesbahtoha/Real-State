import type { Metadata } from 'next';
import Link from 'next/link';
import { HeroSearch } from '@/components/search/PropertySearch';

export const metadata: Metadata = {
  title: 'Find Your Dream Property',
  description: 'Browse verified apartments, houses, land and commercial properties across Bangladesh.',
  openGraph: { title: 'Real Estate — Find Your Dream Property', description: 'Verified properties across Bangladesh.' },
};

async function getData() {
  const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';
  const get = async (p: string) => {
    try {
      const r = await fetch(`${base}${p}`, { next: { revalidate: 120 } });
      if (!r.ok) return null;
      return r.json();
    } catch {
      return null;
    }
  };
  const [home, featured, latest, categories, testimonials, faqs] = await Promise.all([
    get('/homepage'),
    get('/properties/featured?limit=6'),
    get('/properties/latest?limit=6'),
    get('/categories'),
    get('/testimonials'),
    get('/faqs'),
  ]);
  return { home, featured, latest, categories, testimonials, faqs };
}

function section(list: any[] | undefined, key: string) {
  return list?.find((s) => s.sectionKey === key);
}

export default async function HomePage() {
  const { home, featured, latest, categories, testimonials, faqs } = await getData();
  const sections: any[] = home?.data ?? [];
  const hero = section(sections, 'hero');
  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Real Estate',
    url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      {/* Hero */}
      <section className="bg-gradient-to-b from-primary-50 to-white">
        <div className="mx-auto max-w-7xl px-4 py-14 text-center">
          <h1 className="text-3xl font-bold md:text-5xl">{hero?.title ?? 'Find Your Dream Property'}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">
            {hero?.subtitle ?? 'Trusted real estate in Bangladesh'}
            {hero?.description ? ` — ${hero.description}` : ''}
          </p>
          <div className="mx-auto mt-6 max-w-3xl">
            <HeroSearch />
          </div>
          {hero?.buttonText && (
            <Link href={hero.buttonUrl ?? '/properties'} className="mt-4 inline-block rounded-lg bg-primary px-6 py-3 font-semibold text-white hover:bg-primary-600">
              {hero.buttonText}
            </Link>
          )}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 py-10" aria-labelledby="featured-h">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="featured-h" className="text-xl font-bold">Featured Properties</h2>
          <Link href="/properties?featured=true" className="text-sm text-primary hover:underline">View all</Link>
        </div>
        <PropertyRow items={featured?.data ?? []} />
      </section>

      {/* Categories */}
      <section className="bg-surface" aria-labelledby="cat-h">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <h2 id="cat-h" className="mb-4 text-xl font-bold">Browse by Category</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {(categories?.data ?? []).slice(0, 8).map((c: any) => (
              <Link key={c.id} href={`/categories/${c.slug}`} className="rounded-xl border border-border bg-white p-4 hover:border-primary">
                <p className="font-semibold">{c.name}</p>
                <p className="text-sm text-slate-500">{c._count?.properties ?? 0} properties</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest */}
      <section className="mx-auto max-w-7xl px-4 py-10" aria-labelledby="latest-h">
        <h2 id="latest-h" className="mb-4 text-xl font-bold">Latest Properties</h2>
        <PropertyRow items={latest?.data ?? []} />
      </section>

      {/* Testimonials */}
      {!!(testimonials?.data ?? []).length && (
        <section className="bg-surface" aria-labelledby="t-h">
          <div className="mx-auto max-w-7xl px-4 py-10">
            <h2 id="t-h" className="mb-4 text-xl font-bold">What Clients Say</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {(testimonials.data as any[]).slice(0, 3).map((t: any) => (
                <figure key={t.id} className="rounded-xl border border-border bg-white p-4">
                  <blockquote className="text-sm text-slate-600">“{t.review}”</blockquote>
                  <figcaption className="mt-2 text-sm font-semibold">{t.name}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ preview */}
      {!!(faqs?.data ?? []).length && (
        <section className="mx-auto max-w-7xl px-4 py-10" aria-labelledby="faq-h">
          <h2 id="faq-h" className="mb-4 text-xl font-bold">Frequently Asked Questions</h2>
          <div className="space-y-2">
            {(faqs.data as any[]).slice(0, 4).map((f: any) => (
              <details key={f.id} className="rounded-xl border border-border bg-white p-4">
                <summary className="cursor-pointer font-medium">{f.question}</summary>
                <p className="mt-2 text-sm text-slate-600">{f.answer}</p>
              </details>
            ))}
          </div>
          <Link href="/faq" className="mt-3 inline-block text-sm text-primary hover:underline">All FAQs</Link>
        </section>
      )}

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-14">
        <div className="rounded-2xl bg-primary p-8 text-center text-white">
          <h2 className="text-2xl font-bold">Ready to Find Your Property?</h2>
          <div className="mt-4 flex justify-center gap-2">
            <Link href="/properties" className="rounded-lg bg-white px-5 py-2.5 font-semibold text-primary">Explore Properties</Link>
            <Link href="/contact" className="rounded-lg border border-white/40 px-5 py-2.5 font-semibold hover:bg-white/10">Contact Us</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function PropertyRow({ items }: { items: any[] }) {
  if (!items.length) return <p className="text-sm text-slate-500">No properties yet. Check back soon.</p>;
  // lightweight server-rendered cards (client PropertyCard used on interactive pages)
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((p: any) => (
        <Link key={p.id} href={`/properties/${p.slug}`} className="overflow-hidden rounded-xl border border-border bg-white shadow-sm hover:shadow">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {p.images?.[0]?.url ? <img src={p.images[0].url} alt={p.title} className="aspect-[4/3] w-full object-cover" loading="lazy" /> : <div className="flex aspect-[4/3] items-center justify-center bg-slate-100 text-sm text-slate-400">No image</div>}
          <div className="space-y-1 p-4">
            <p className="font-bold text-primary">৳ {Number(p.price ?? 0).toLocaleString('en-IN')}</p>
            <p className="line-clamp-1 font-semibold">{p.title}</p>
            {p.address && <p className="line-clamp-1 text-sm text-slate-500">{p.address}</p>}
          </div>
        </Link>
      ))}
    </div>
  );
}
