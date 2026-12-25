import { z } from 'zod';

export const createPropertyTypeSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(2000).optional(),
  isActive: z.boolean().default(true),
});
export const updatePropertyTypeSchema = createPropertyTypeSchema.partial();
export const idParam = z.object({ id: z.string().min(1) });
