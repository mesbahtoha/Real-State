import { z } from 'zod';

export const categorySchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(2000).optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});
export type CategoryInput = z.infer<typeof categorySchema>;

export const propertyTypeSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(2000).optional(),
  isActive: z.boolean().default(true),
});

export const amenitySchema = z.object({
  name: z.string().min(2).max(100),
  icon: z.string().max(100).optional(),
  isActive: z.boolean().default(true),
});
