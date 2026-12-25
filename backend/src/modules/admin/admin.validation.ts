import { z } from 'zod';

const role = z.enum(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
const password = z.string().min(8, 'Password must be at least 8 characters').max(72);

export const createAdminSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password,
  role: role.default('ADMIN'),
});

export const updateAdminSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  role: role.optional(),
  isActive: z.boolean().optional(),
  password: password.optional(),
});
