import { z } from 'zod';
import { optionalEmail, optionalId, optionalText, paginationQuery, phoneNumber } from '../../utils/validation';

const status = z.enum(['NEW', 'CONTACTED', 'INTERESTED', 'FOLLOW_UP', 'CLOSED', 'CANCELLED']);

export const createLeadSchema = z.object({
  propertyId: optionalId(),
  name: z.string().trim().min(2, 'Enter your name').max(100),
  phone: phoneNumber,
  email: optionalEmail(),
  message: optionalText(2000),
  source: optionalText(100),
});
export type CreateLeadInput = z.infer<typeof createLeadSchema>;

export const whatsappClickSchema = z.object({ propertyId: optionalId() });
export const leadStatusSchema = z.object({ status });
export const leadQuerySchema = paginationQuery.extend({
  status: status.optional(),
  propertyId: z.string().optional(),
});
