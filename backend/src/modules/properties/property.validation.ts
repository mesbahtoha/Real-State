import { z } from 'zod';

const baseProperty = z.object({
  title: z.string().min(3).max(300),
  shortDescription: z.string().max(500).optional(),
  description: z.string().max(20000).optional(),
  categoryId: z.string().min(1),
  propertyTypeId: z.string().min(1),
  purpose: z.enum(['SALE', 'RENT', 'LEASE']),
  status: z.enum(['DRAFT', 'PUBLISHED', 'SOLD', 'RENTED', 'ARCHIVED']).default('DRAFT'),
  price: z.coerce.number().nonnegative().optional(),
  priceType: z.enum(['FIXED', 'NEGOTIABLE', 'PER_MONTH', 'PER_SQFT', 'CALL_FOR_PRICE']).default('FIXED'),
  areaSqft: z.coerce.number().positive().optional(),
  bedrooms: z.coerce.number().int().min(0).max(100).optional(),
  bathrooms: z.coerce.number().int().min(0).max(100).optional(),
  balconies: z.coerce.number().int().min(0).max(50).optional(),
  floorNumber: z.coerce.number().int().min(0).max(200).optional(),
  totalFloors: z.coerce.number().int().min(0).max(200).optional(),
  parkingSpaces: z.coerce.number().int().min(0).max(100).optional(),
  facing: z.string().max(50).optional(),
  yearBuilt: z.coerce.number().int().min(1800).max(2100).optional(),
  address: z.string().max(1000).optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  areaId: z.string().min(1).optional(),
  isFeatured: z.boolean().default(false),
  isVerified: z.boolean().default(false),
  videoUrl: z.string().url().optional().or(z.literal('')),
  seoTitle: z.string().max(200).optional(),
  seoDescription: z.string().max(500).optional(),
  seoImage: z.string().url().optional().or(z.literal('')),
  amenityIds: z.array(z.string().min(1)).default([]),
});

export const createPropertySchema = baseProperty;
export const updatePropertySchema = baseProperty.partial().omit({ amenityIds: true }).extend({
  amenityIds: z.array(z.string().min(1)).optional(),
});

export const propertyIdParam = z.object({ id: z.string().min(1) });
export const propertySlugParam = z.object({ slug: z.string().min(1) });

export const publicPropertyQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  propertyType: z.string().optional(),
  purpose: z.enum(['SALE', 'RENT', 'LEASE']).optional(),
  status: z.enum(['PUBLISHED', 'SOLD', 'RENTED']).optional(),
  division: z.string().optional(),
  district: z.string().optional(),
  upazila: z.string().optional(),
  area: z.string().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  minArea: z.coerce.number().nonnegative().optional(),
  maxArea: z.coerce.number().nonnegative().optional(),
  bedrooms: z.coerce.number().int().min(0).optional(),
  bathrooms: z.coerce.number().int().min(0).optional(),
  featured: z.enum(['true', 'false']).optional(),
  sort: z.enum(['newest', 'oldest', 'price_asc', 'price_desc', 'area_asc', 'area_desc', 'popular']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});

export const adminPropertyQuerySchema = z.object({
  search: z.string().optional(),
  categoryId: z.string().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'SOLD', 'RENTED', 'ARCHIVED']).optional(),
  purpose: z.enum(['SALE', 'RENT', 'LEASE']).optional(),
  isFeatured: z.enum(['true', 'false']).optional(),
  sort: z.enum(['newest', 'oldest', 'price_asc', 'price_desc', 'area_asc', 'area_desc', 'popular']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});

export const statusSchema = z.object({ status: z.enum(['DRAFT', 'PUBLISHED', 'SOLD', 'RENTED', 'ARCHIVED']) });

export const reorderImagesSchema = z.object({
  orders: z.array(z.object({ id: z.string().min(1), sortOrder: z.number().int().min(0) })).min(1),
});

export const updateImageSchema = z.object({
  altText: z.string().max(300).optional(),
  isPrimary: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});
