import { formatPrice } from '@/lib/utils';

const steps = (values: number[]) => values.map((v) => ({ value: String(v), label: formatPrice(v) }));

const MONTHLY = [15000, 25000, 40000, 60000, 100000, 200000, 500000];

export const PRICE_STEPS = {
  SALE: steps([3000000, 5000000, 8000000, 15000000, 30000000, 50000000, 100000000]),
  RENT: steps(MONTHLY),
  LEASE: steps(MONTHLY),
};

/** Query keys the results page understands. Anything else in the address is ignored. */
export const FILTER_KEYS = [
  'search', 'purpose', 'category', 'propertyType', 'division', 'district', 'upazila', 'area',
  'minPrice', 'maxPrice', 'minArea', 'maxArea', 'bedrooms', 'bathrooms', 'featured', 'status',
] as const;
