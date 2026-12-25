export const PAGINATION_DEFAULTS = {
  page: 1,
  limit: 12,
  maxLimit: 100,
} as const;

export const PROPERTY_SORTS = [
  'newest',
  'oldest',
  'price_asc',
  'price_desc',
  'area_asc',
  'area_desc',
  'popular',
] as const;

export type PropertySort = (typeof PROPERTY_SORTS)[number];

export const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export const COOKIE_NAMES = {
  accessToken: 'accessToken',
} as const;

export const HOMEPAGE_SECTION_KEYS = [
  'hero',
  'featured-properties',
  'categories',
  'locations',
  'why-us',
  'latest-properties',
  'statistics',
  'testimonials',
  'faq',
  'cta',
] as const;

export const SEO_PAGE_KEYS = ['home', 'properties', 'about', 'contact', 'faq'] as const;
