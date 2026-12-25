import { z } from 'zod';
import { paginationQuery } from '../../utils/validation';

export const activityQuerySchema = paginationQuery.extend({
  adminId: z.string().optional(),
  action: z.enum(['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'PUBLISH', 'ARCHIVE', 'STATUS_CHANGE']).optional(),
  entity: z.string().max(100).optional(),
  entityId: z.string().max(100).optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
});
