import { z } from 'zod';

const bdPhone = z.string().regex(/^[+\d][\d\s-]{6,20}$/, 'Valid phone number is required');

export const createLeadSchema = z.object({
  propertyId: z.string().min(1).optional(),
  name: z.string().min(2).max(100),
  phone: bdPhone,
  email: z.string().email().optional().or(z.literal('')),
  message: z.string().max(2000).optional(),
  source: z.string().max(100).optional(),
});

export const whatsappClickSchema = z.object({
  propertyId: z.string().min(1).optional(),
});

export const leadStatusSchema = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'INTERESTED', 'FOLLOW_UP', 'CLOSED', 'CANCELLED']),
});

export const leadQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  status: z.enum(['NEW', 'CONTACTED', 'INTERESTED', 'FOLLOW_UP', 'CLOSED', 'CANCELLED']).optional(),
  propertyId: z.string().optional(),
});

export const idParam = z.object({ id: z.string().min(1) });
