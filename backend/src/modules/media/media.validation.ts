import { z } from 'zod';
import { paginationQuery } from '../../utils/validation';

export const mediaQuerySchema = paginationQuery.extend({ type: z.enum(['IMAGE', 'VIDEO', 'DOCUMENT']).optional() });
