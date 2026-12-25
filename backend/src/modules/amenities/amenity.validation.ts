import { z } from 'zod';

export const createAmenitySchema = z.object({
  name: z.string().min(2).max(100),
  icon: z.string().max(100).optional(),
  isActive: z.boolean().default(true),
});
export const updateAmenitySchema = createAmenitySchema.partial();
export const idParam = z.object({ id: z.string().min(1) });
