import 'server-only';
import { cache } from 'react';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { env } from '@/config/env';
import type { PaginatedResponse } from '@/types/api';
import type { HomepageSection } from '@/types/homepage';
import type { District, Division } from '@/types/location';
import type { Category, Property, PropertyType } from '@/types/property';
import type { Faq, SeoSetting, SocialLink, Testimonial, WebsiteSettings } from '@/types/settings';

/** How long public pages may reuse an answer, in seconds. Changes made in the admin area end it early. */
const FRESH = 300;
/** Marks every stored answer, so /api/revalidate can drop them all. */
export const CONTENT = 'content';

type Result<T> = { ok: true; body: T } | { ok: false; status: number };

async function request<T>(path: string): Promise<Result<T>> {
  const result = await tryFetch<T>(path);
  // Images are often built where the API cannot be reached. Render such pages on request
  // instead of freezing an empty version of them into the build.
  if (!result.ok && isOutage(result.status) && process.env.NEXT_PHASE === 'phase-production-build') await connection();
  return result;
}

const isOutage = (status: number) => status === 0 || status >= 500;

async function tryFetch<T>(path: string): Promise<Result<T>> {
  try {
    const res = await fetch(`${env.serverApiUrl}${path}`, {
      next: { revalidate: FRESH, tags: [CONTENT] },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return { ok: false, status: res.status };
    return { ok: true, body: (await res.json()) as T };
  } catch {
    return { ok: false, status: 0 };
  }
}

/** For content a page can do without: a failure becomes the fallback. */
async function optional<T>(path: string, fallback: T): Promise<T> {
  const r = await request<{ data: T }>(path);
  return r.ok ? r.body.data ?? fallback : fallback;
}

/**
 * For lists that would be misleading if shown empty during an outage. Throwing keeps the last
 * good copy of a cached page; without one, visitors see the error page.
 */
async function list<T>(path: string): Promise<T[]> {
  const r = await request<{ data: T[] }>(path);
  if (r.ok) return r.body.data;
  throw new Error(`API request failed (${r.status || 'network error'}): ${path}`);
}

/** For content the page is about: 404 becomes null, anything else throws to the error page. */
async function required<T>(path: string): Promise<T | null> {
  const r = await request<{ data: T }>(path);
  if (r.ok) return r.body.data;
  if (r.status === 404) return null;
  throw new Error(`API request failed (${r.status || 'network error'}): ${path}`);
}

async function requiredPage<T>(path: string): Promise<PaginatedResponse<T>> {
  const r = await request<PaginatedResponse<T>>(path);
  if (r.ok) return r.body;
  throw new Error(`API request failed (${r.status || 'network error'}): ${path}`);
}

const seg = encodeURIComponent;

export const getSettings = cache(() => optional<Partial<WebsiteSettings>>('/settings', {}));
export const getSocialLinks = cache(() => optional<SocialLink[]>('/social-links', []));
export const getHomepage = () => list<HomepageSection>('/homepage');
export const getCategories = cache(() => list<Category>('/categories'));
export const getPropertyTypes = () => optional<PropertyType[]>('/property-types', []);
export const getLocationTree = cache(() => list<Division & { districts: District[] }>('/locations/tree'));
export const getFeatured = (limit: number) => list<Property>(`/properties/featured?limit=${limit}`);
export const getLatest = (limit: number) => list<Property>(`/properties/latest?limit=${limit}`);
export const getSimilar = (slug: string) => optional<Property[]>(`/properties/${seg(slug)}/similar`, []);
export const getTestimonials = () => optional<Testimonial[]>('/testimonials', []);
export const getFaqs = () => list<Faq>('/faqs');

export const getProperty = cache((slug: string) => required<Property>(`/properties/${seg(slug)}`));
export const getCategory = cache((slug: string) => required<Category>(`/categories/${seg(slug)}`));
export const getDistrict = cache((slug: string) => required<District>(`/locations/districts/${seg(slug)}`));
export const getCategoryProperties = (slug: string, page: number) =>
  requiredPage<Property>(`/categories/${seg(slug)}/properties?page=${page}&limit=12`);
export const getProperties = (query: URLSearchParams) => requiredPage<Property>(`/properties?${query}`);

export async function siteName(): Promise<string> {
  return (await getSettings()).siteName || 'Real Estate';
}

/** Metadata edited under Admin → SEO, falling back to the page's own copy. */
export async function pageMetadata(pageKey: string, path: string, fallback: { title: string; description: string }): Promise<Metadata> {
  const seo = await optional<Partial<SeoSetting>>(`/seo/${pageKey}`, {});
  const title = seo.metaTitle || fallback.title;
  const description = seo.metaDescription || fallback.description;
  return {
    title,
    description,
    keywords: seo.keywords || undefined,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, images: [seo.ogImage || '/og.jpg'] },
  };
}

type Search = Record<string, string | string[] | undefined>;

export function pageNumber(search: Search): number {
  const n = Number(first(search.page));
  return Number.isInteger(n) && n > 0 ? n : 1;
}

export function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
