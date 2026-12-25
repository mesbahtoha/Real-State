export const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Properties', href: '/properties' },
  { label: 'Categories', href: '/categories' },
  { label: 'Locations', href: '/locations' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'FAQ', href: '/faq' },
] as const;

export const SORT_OPTIONS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Oldest', value: 'oldest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Area: Low to High', value: 'area_asc' },
  { label: 'Area: High to Low', value: 'area_desc' },
  { label: 'Most Viewed', value: 'popular' },
] as const;

export const PROPERTY_STATUSES = ['DRAFT', 'PUBLISHED', 'SOLD', 'RENTED', 'ARCHIVED'] as const;
export const PROPERTY_PURPOSES = ['SALE', 'RENT', 'LEASE'] as const;
export const PRICE_TYPES = ['FIXED', 'NEGOTIABLE', 'PER_MONTH', 'PER_SQFT', 'CALL_FOR_PRICE'] as const;
export const LEAD_STATUSES = ['NEW', 'CONTACTED', 'INTERESTED', 'FOLLOW_UP', 'CLOSED', 'CANCELLED'] as const;
export const VISIT_STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const;

export const STALE = {
  short: 60 * 1000,
  medium: 5 * 60 * 1000,
  long: 30 * 60 * 1000,
} as const;
