import { z } from 'zod';
import { blankableNumber, blankableText, blankableUrl, requiredText } from './fields';

const count = (max: number) =>
  blankableNumber(z.number('Enter a number').int('Enter a whole number').min(0, 'Cannot be negative').max(max, `Must be ${max} or less`));

export const propertySchema = z
  .object({
    title: requiredText('Title', 3, 300),
    categoryId: z.string().min(1, 'Choose a category'),
    propertyTypeId: z.string().min(1, 'Choose a property type'),
    purpose: z.enum(['SALE', 'RENT', 'LEASE']),
    status: z.enum(['DRAFT', 'PUBLISHED', 'SOLD', 'RENTED', 'ARCHIVED']),
    price: blankableNumber(z.number('Enter a number').nonnegative('Cannot be negative')),
    priceType: z.enum(['FIXED', 'NEGOTIABLE', 'PER_MONTH', 'PER_SQFT', 'CALL_FOR_PRICE']),
    areaSqft: blankableNumber(z.number('Enter a number').positive('Must be more than 0')),
    bedrooms: count(100),
    bathrooms: count(100),
    balconies: count(50),
    floorNumber: count(200),
    totalFloors: count(200),
    parkingSpaces: count(100),
    yearBuilt: blankableNumber(z.number('Enter a year').int().min(1800, 'Enter a year after 1800').max(2100, 'Enter a year before 2100')),
    facing: blankableText(50),
    shortDescription: blankableText(500),
    description: blankableText(20000),
    address: blankableText(1000),
    latitude: blankableNumber(z.number('Enter a number').min(-90, 'Must be between -90 and 90').max(90, 'Must be between -90 and 90')),
    longitude: blankableNumber(z.number('Enter a number').min(-180, 'Must be between -180 and 180').max(180, 'Must be between -180 and 180')),
    areaId: z.preprocess((v) => v || null, z.string().nullable()),
    isFeatured: z.boolean(),
    isVerified: z.boolean(),
    videoUrl: blankableUrl(),
    seoTitle: blankableText(200),
    seoDescription: blankableText(500),
    amenityIds: z.array(z.string()),
  })
  .refine((v) => v.floorNumber == null || v.totalFloors == null || v.floorNumber <= v.totalFloors, {
    message: 'Cannot be above the total number of floors',
    path: ['floorNumber'],
  });
export type PropertyPayload = z.output<typeof propertySchema>;
