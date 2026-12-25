import { z } from 'zod';
import { optionalText, optionalImage, paginationQuery } from '../../utils/validation';

// Defaults live only on the create schema: with Zod 4 a partial() schema would still apply them,
// and a PATCH of one field would silently reset the others.
const fields = {
  name: z.string().trim().min(2).max(100),
  description: optionalText(2000),
  imageUrl: optionalImage(),
};

export const createCategorySchema = z.object({
  ...fields,
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});
export const updateCategorySchema = z
  .object({ ...fields, isActive: z.boolean(), sortOrder: z.coerce.number().int() })
  .partial();
export const categorySlugParam = z.object({ slug: z.string().min(1) });
export const categoryQuerySchema = paginationQuery.extend({ isActive: z.enum(['true', 'false']).optional() });
