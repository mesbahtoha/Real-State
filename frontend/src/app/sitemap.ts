import type { MetadataRoute } from 'next';
import { env } from '@/config/env';
import { LANGS, localHref } from '@/i18n/core';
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
  /** Each page once per language, each naming the other. */
  const both = (path: string, lastModified?: string): MetadataRoute.Sitemap => {
    const languages = Object.fromEntries(LANGS.map((lang) => [lang, env.siteUrl + localHref(lang, path)]));
    return LANGS.map((lang) => ({ url: languages[lang], lastModified, alternates: { languages } }));
  };
  return [
    ...['/', '/properties', '/categories', '/locations', '/about', '/contact', '/faq'].flatMap((path) => both(path)),
    ...categories.flatMap((c) => both(`/categories/${c.slug}`)),
    ...divisions.flatMap((d) => d.districts).filter((d) => d.propertyCount).flatMap((d) => both(`/locations/${d.slug}`)),
    ...properties.flatMap((p) => both(`/properties/${p.slug}`, p.updatedAt)),
  ];
}
