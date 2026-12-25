import { z } from 'zod';
import { optionalText, optionalImage } from '../../utils/validation';

export const updateSectionSchema = z.object({
  title: optionalText(300),
  subtitle: optionalText(500),
  description: optionalText(5000),
  imageUrl: optionalImage(),
  buttonText: optionalText(100),
  // A path on this site or a full web address. Anything else (javascript:, data:) is rejected.
  buttonUrl: z.preprocess(
    (v) => (v === '' ? null : v),
    z
      .string()
      .max(500)
      .regex(/^(\/(?!\/)|https?:\/\/)/, 'Use a path like /contact or a full https:// address')
      .nullable()
      .optional()
  ),
  isEnabled: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
});

export const sectionKeyParam = z.object({ sectionKey: z.string().min(1) });
