import { z } from 'zod';

const phone = z.string().regex(/^[+\d][\d\s-]{6,20}$/, 'Valid phone number is required');

export const leadSchema = z.object({
  propertyId: z.string().min(1).optional(),
  name: z.string().min(2, 'Name is required').max(100),
  phone,
  email: z.string().email().optional().or(z.literal('')),
  message: z.string().max(2000).optional(),
});
export type LeadInput = z.infer<typeof leadSchema>;

export const visitSchema = z.object({
  propertyId: z.string().min(1).optional(),
  name: z.string().min(2, 'Name is required').max(100),
  phone,
  email: z.string().email().optional().or(z.literal('')),
  preferredDate: z.string().optional(),
  preferredTime: z.string().max(50).optional(),
  message: z.string().max(2000).optional(),
});
export type VisitInput = z.infer<typeof visitSchema>;
