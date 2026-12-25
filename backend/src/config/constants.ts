export const PAGINATION_DEFAULTS = {
  page: 1,
  limit: 12,
  maxLimit: 100,
} as const;

export const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export const COOKIE_NAMES = {
  accessToken: 'accessToken',
} as const;

/** Statuses a visitor may see. Drafts and archived listings stay private. */
export const PUBLIC_PROPERTY_STATUSES = ['PUBLISHED', 'SOLD', 'RENTED'] as const;
