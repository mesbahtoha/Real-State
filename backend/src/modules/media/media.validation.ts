import { z } from 'zod';

export const idParam = z.object({ id: z.string().min(1) });
export const mediaQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  type: z.enum(['IMAGE', 'VIDEO', 'DOCUMENT']).optional(),
});
