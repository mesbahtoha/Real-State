import { z } from 'zod';
import { optionalEmail, optionalId, optionalText, paginationQuery, phoneNumber } from '../../utils/validation';

const status = z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']);
const DAY_MS = 24 * 60 * 60 * 1000;

export const createVisitSchema = z.object({
  propertyId: optionalId(),
  name: z.string().trim().min(2, 'Enter your name').max(100),
  phone: phoneNumber,
  email: optionalEmail(),
  // The form sends '' when no date is picked. One day of slack covers time zones ahead of UTC.
  preferredDate: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? undefined : new Date(v as string)),
    z
      .date('Enter a valid date')
      .refine((d) => d.getTime() > Date.now() - 2 * DAY_MS, 'Choose today or a later date')
      .optional()
  ),
  preferredTime: optionalText(50),
  message: optionalText(2000),
});
export type CreateVisitInput = z.infer<typeof createVisitSchema>;

export const visitStatusSchema = z.object({ status });
export const visitQuerySchema = paginationQuery.extend({ status: status.optional() });
