import { z } from 'zod';

export const updateSettingsSchema = z.object({
  siteName: z.string().max(200).optional(),
  logoUrl: z.string().url().optional().or(z.literal('')),
  faviconUrl: z.string().url().optional().or(z.literal('')),
  siteTitle: z.string().max(300).optional(),
  siteDescription: z.string().max(1000).optional(),
  phone: z.string().max(30).optional(),
  whatsappNumber: z.string().max(30).optional(),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().max(1000).optional(),
  openingHours: z.string().max(300).optional(),
});

export const createSocialSchema = z.object({
  platform: z.string().min(2).max(50),
  url: z.string().url(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});
export const updateSocialSchema = createSocialSchema.partial();
export const idParam = z.object({ id: z.string().min(1) });
