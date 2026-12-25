import { z } from 'zod';
import { optionalNumber, optionalText, optionalImage } from '../../utils/validation';

const fields = {
  name: z.string().trim().min(2).max(100),
  designation: optionalText(200),
  imageUrl: optionalImage(),
  review: z.string().trim().min(3).max(5000),
  rating: optionalNumber(z.number().int().min(1).max(5)),
};

export const createTestimonialSchema = z.object({
  ...fields,
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});
export const updateTestimonialSchema = z
  .object({ ...fields, isActive: z.boolean(), sortOrder: z.coerce.number().int() })
  .partial();
