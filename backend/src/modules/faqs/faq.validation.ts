import { z } from 'zod';

const fields = {
  question: z.string().trim().min(3).max(500),
  answer: z.string().trim().min(3).max(5000),
};

export const createFaqSchema = z.object({
  ...fields,
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});
export const updateFaqSchema = z
  .object({ ...fields, isActive: z.boolean(), sortOrder: z.coerce.number().int() })
  .partial();
