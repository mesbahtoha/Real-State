import { z } from 'zod';
import { optionalText, optionalImage } from '../../utils/validation';

export const updateSeoSchema = z.object({
  metaTitle: optionalText(200),
  metaDescription: optionalText(500),
  keywords: optionalText(500),
  ogImage: optionalImage(),
});
export const pageKeyParam = z.object({ pageKey: z.string().regex(/^[a-z0-9-]{1,50}$/, 'Invalid page key') });
