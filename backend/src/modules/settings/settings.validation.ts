import { z } from 'zod';
import { optionalEmail, optionalText, optionalImage } from '../../utils/validation';

export const updateSettingsSchema = z.object({
  siteName: optionalText(200),
  logoUrl: optionalImage(),
  faviconUrl: optionalImage(),
  siteTitle: optionalText(300),
  siteDescription: optionalText(1000),
  phone: optionalText(30),
  whatsappNumber: optionalText(30),
  email: optionalEmail(),
  address: optionalText(1000),
  openingHours: optionalText(300),
});

const social = {
  platform: z.string().trim().toLowerCase().min(2).max(50),
  url: z.url({ protocol: /^https?$/, message: 'Must be a valid http(s) URL' }),
};
export const createSocialSchema = z.object({
  ...social,
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});
export const updateSocialSchema = z
  .object({ ...social, isActive: z.boolean(), sortOrder: z.coerce.number().int() })
  .partial();
