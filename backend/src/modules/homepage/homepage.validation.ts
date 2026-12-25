import { z } from 'zod';

export const updateSectionSchema = z.object({
  title: z.string().max(300).optional(),
  subtitle: z.string().max(500).optional(),
  description: z.string().max(5000).optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  buttonText: z.string().max(100).optional(),
  buttonUrl: z.string().max(500).optional(),
  isEnabled: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
});

export const sectionKeyParam = z.object({ sectionKey: z.string().min(1) });
