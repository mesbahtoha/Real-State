export const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Properties', href: '/properties' },
  { label: 'Categories', href: '/categories' },
  { label: 'Locations', href: '/locations' },
  { label: 'About', href: '/about' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
] as const;

export const SORT_OPTIONS = [
  { label: 'Newest first', value: 'newest' },
  { label: 'Oldest first', value: 'oldest' },
  { label: 'Price: low to high', value: 'price_asc' },
  { label: 'Price: high to low', value: 'price_desc' },
  { label: 'Size: small to large', value: 'area_asc' },
  { label: 'Size: large to small', value: 'area_desc' },
  { label: 'Most viewed', value: 'popular' },
];

/** What a visitor calls each purpose. */
export const PURPOSE_LABELS = { SALE: 'For sale', RENT: 'For rent', LEASE: 'For lease' } as const;
export const PURPOSE_VERBS = { SALE: 'Buy', RENT: 'Rent', LEASE: 'Lease' } as const;

export const STATUS_LABELS = { DRAFT: 'Draft', PUBLISHED: 'Published', SOLD: 'Sold', RENTED: 'Rented', ARCHIVED: 'Archived' } as const;
export const PRICE_TYPE_LABELS = {
  FIXED: 'Fixed',
  NEGOTIABLE: 'Negotiable',
  PER_MONTH: 'Per month',
  PER_SQFT: 'Per sq ft',
  CALL_FOR_PRICE: 'Call for price',
} as const;
export const LEAD_STATUS_LABELS = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  INTERESTED: 'Interested',
  FOLLOW_UP: 'Follow up',
  CLOSED: 'Closed',
  CANCELLED: 'Cancelled',
} as const;
export const VISIT_STATUS_LABELS = { PENDING: 'Pending', CONFIRMED: 'Confirmed', COMPLETED: 'Completed', CANCELLED: 'Cancelled' } as const;

export const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));
