import { z } from 'zod';

export const createTestimonialSchema = z.object({
  name: z.string().min(2).max(100),
  designation: z.string().max(200).optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  review: z.string().min(3).max(5000),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});
export const updateTestimonialSchema = createTestimonialSchema.partial();
export const idParam = z.object({ id: z.string().min(1) });
