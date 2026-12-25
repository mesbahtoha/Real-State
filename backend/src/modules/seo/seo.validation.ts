import { z } from 'zod';

export const updateSeoSchema = z.object({
  metaTitle: z.string().max(200).optional(),
  metaDescription: z.string().max(500).optional(),
  keywords: z.string().max(500).optional(),
  ogImage: z.string().url().optional().or(z.literal('')),
});
export const pageKeyParam = z.object({ pageKey: z.string().min(1) });
