import type { MetadataRoute } from 'next';

const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: Array<{ url: string; lastModified?: Date; changeFrequency?: any; priority?: number }> = [
    { url: site, changeFrequency: 'daily', priority: 1 },
    { url: `${site}/properties`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${site}/categories`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${site}/locations`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${site}/about`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${site}/contact`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${site}/faq`, changeFrequency: 'monthly', priority: 0.5 },
  ];
  try {
    const [props, cats] = await Promise.all([
      fetch(`${base}/properties/latest?limit=50`, { next: { revalidate: 3600 } }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${base}/categories`, { next: { revalidate: 3600 } }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]);
    for (const p of props?.data ?? []) urls.push({ url: `${site}/properties/${p.slug}`, changeFrequency: 'weekly', priority: 0.8 });
    for (const c of cats?.data ?? []) urls.push({ url: `${site}/categories/${c.slug}`, changeFrequency: 'weekly', priority: 0.6 });
  } catch {
    /* ignore */
  }
  return urls;
}
