import { z } from 'zod';
import { optionalId, optionalNumber, optionalImage, optionalText, optionalUrl, paginationQuery } from '../../utils/validation';

const purpose = z.enum(['SALE', 'RENT', 'LEASE']);
const status = z.enum(['DRAFT', 'PUBLISHED', 'SOLD', 'RENTED', 'ARCHIVED']);
const priceType = z.enum(['FIXED', 'NEGOTIABLE', 'PER_MONTH', 'PER_SQFT', 'CALL_FOR_PRICE']);
const sort = z.enum(['newest', 'oldest', 'price_asc', 'price_desc', 'area_asc', 'area_desc', 'popular']);
const count = (max: number) => optionalNumber(z.number().int().min(0).max(max));

const fields = {
  title: z.string().trim().min(3).max(300),
  shortDescription: optionalText(500),
  description: optionalText(20000),
  categoryId: z.string().min(1, 'Category is required'),
  propertyTypeId: z.string().min(1, 'Property type is required'),
  purpose,
  price: optionalNumber(z.number().nonnegative().max(9_999_999_999_999)),
  areaSqft: optionalNumber(z.number().positive().max(9_999_999_999)),
  bedrooms: count(100),
  bathrooms: count(100),
  balconies: count(50),
  floorNumber: count(200),
  totalFloors: count(200),
  parkingSpaces: count(100),
  facing: optionalText(50),
  yearBuilt: optionalNumber(z.number().int().min(1800).max(2100)),
  address: optionalText(1000),
  latitude: optionalNumber(z.number().min(-90).max(90)),
  longitude: optionalNumber(z.number().min(-180).max(180)),
  areaId: optionalId(),
  videoUrl: optionalUrl(),
  seoTitle: optionalText(200),
  seoDescription: optionalText(500),
  seoImage: optionalImage(),
};

const floorsMakeSense = (v: { floorNumber?: number | null; totalFloors?: number | null }) =>
  v.floorNumber == null || v.totalFloors == null || v.floorNumber <= v.totalFloors;
const floorsIssue = { message: 'Floor cannot be above the total number of floors', path: ['floorNumber'] };

export const createPropertySchema = z
  .object({
    ...fields,
    status: status.default('DRAFT'),
    priceType: priceType.default('FIXED'),
    isFeatured: z.boolean().default(false),
    isVerified: z.boolean().default(false),
    amenityIds: z.array(z.string().min(1)).default([]),
  })
  .refine(floorsMakeSense, floorsIssue);
export type CreatePropertyInput = z.infer<typeof createPropertySchema>;

// No defaults here: a PATCH must only touch the fields it was sent.
export const updatePropertySchema = z
  .object({
    ...fields,
    status,
    priceType,
    isFeatured: z.boolean(),
    isVerified: z.boolean(),
    amenityIds: z.array(z.string().min(1)),
  })
  .partial()
  .refine(floorsMakeSense, floorsIssue);
export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;

export const propertyIdParam = z.object({ propertyId: z.string().min(1) });
export const propertySlugParam = z.object({ slug: z.string().min(1) });
export const propertyImageParam = z.object({ propertyId: z.string().min(1), imageId: z.string().min(1) });

const amount = z.coerce.number().nonnegative().optional();
const minimum = z.coerce.number().int().min(0).optional();

export const publicPropertyQuerySchema = paginationQuery.extend({
  search: z.string().trim().max(200).optional(),
  category: z.string().optional(),
  propertyType: z.string().optional(),
  purpose: purpose.optional(),
  status: z.enum(['PUBLISHED', 'SOLD', 'RENTED']).optional(),
  division: z.string().optional(),
  district: z.string().optional(),
  upazila: z.string().optional(),
  area: z.string().optional(),
  minPrice: amount,
  maxPrice: amount,
  minArea: amount,
  maxArea: amount,
  bedrooms: minimum,
  bathrooms: minimum,
  featured: z.enum(['true', 'false']).optional(),
  sort: sort.default('newest'),
});
export type PublicPropertyQuery = z.infer<typeof publicPropertyQuerySchema>;

export const listLimitQuery = z.object({ limit: z.coerce.number().int().min(1).max(24).catch(8) });

export const adminPropertyQuerySchema = paginationQuery.extend({
  search: z.string().trim().max(200).optional(),
  categoryId: z.string().optional(),
  status: status.optional(),
  purpose: purpose.optional(),
  isFeatured: z.enum(['true', 'false']).optional(),
  sort: sort.default('newest'),
});
export type AdminPropertyQuery = z.infer<typeof adminPropertyQuerySchema>;

export const statusSchema = z.object({ status });

export const reorderImagesSchema = z.object({
  orders: z.array(z.object({ id: z.string().min(1), sortOrder: z.number().int().min(0) })).min(1).max(200),
});

export const updateImageSchema = z.object({
  altText: optionalText(300),
  isPrimary: z.literal(true, 'Set another image as the cover instead').optional(),
  sortOrder: z.number().int().min(0).optional(),
});
