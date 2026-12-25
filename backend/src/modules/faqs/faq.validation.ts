import { z } from 'zod';

export const createFaqSchema = z.object({
  question: z.string().min(3).max(500),
  answer: z.string().min(3).max(5000),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});
export const updateFaqSchema = createFaqSchema.partial();
export const idParam = z.object({ id: z.string().min(1) });
