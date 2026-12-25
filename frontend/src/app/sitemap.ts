import type { MetadataRoute } from 'next';
import { env } from '@/config/env';
import { getCategories, getLocationTree, getProperties } from '@/lib/server-api';
import type { Property } from '@/types/property';

export const revalidate = 3600;

const PER_PAGE = 100;
const MAX_PAGES = 50;

async function allProperties(): Promise<Property[]> {
  const rows: Property[] = [];
  try {
    for (let page = 1; page <= MAX_PAGES; page++) {
      const res = await getProperties(new URLSearchParams({ page: String(page), limit: String(PER_PAGE) }));
      rows.push(...res.data);
      if (!res.meta.hasNextPage) break;
    }
  } catch {
    // List what we have; the sitemap is rebuilt within the hour.
  }
  return rows;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [properties, categories, divisions] = await Promise.all([allProperties(), getCategories(), getLocationTree()]);
  const at = (path: string) => `${env.siteUrl}${path}`;
  return [
    ...['', '/properties', '/categories', '/locations', '/about', '/contact', '/faq'].map((path) => ({ url: at(path) })),
    ...categories.map((c) => ({ url: at(`/categories/${c.slug}`) })),
    ...divisions.flatMap((d) => d.districts).filter((d) => d.propertyCount).map((d) => ({ url: at(`/locations/${d.slug}`) })),
    ...properties.map((p) => ({ url: at(`/properties/${p.slug}`), lastModified: p.updatedAt })),
  ];
}
