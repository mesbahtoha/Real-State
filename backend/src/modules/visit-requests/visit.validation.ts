import { z } from 'zod';

export const createVisitSchema = z.object({
  propertyId: z.string().min(1).optional(),
  name: z.string().min(2).max(100),
  phone: z.string().regex(/^[+\d][\d\s-]{6,20}$/, 'Valid phone number is required'),
  email: z.string().email().optional().or(z.literal('')),
  preferredDate: z.coerce.date().optional(),
  preferredTime: z.string().max(50).optional(),
  message: z.string().max(2000).optional(),
});

export const visitStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']),
});

export const visitQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']).optional(),
});

export const idParam = z.object({ id: z.string().min(1) });
