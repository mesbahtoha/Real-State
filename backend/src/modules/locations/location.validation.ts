import { z } from 'zod';

export const createDivisionSchema = z.object({ name: z.string().min(2).max(100) });
export const updateDivisionSchema = z.object({ name: z.string().min(2).max(100).optional(), isActive: z.boolean().optional() });

export const createDistrictSchema = z.object({
  name: z.string().min(2).max(100),
  divisionId: z.string().min(1),
  isActive: z.boolean().default(true),
});
export const updateDistrictSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  divisionId: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
});

export const createUpazilaSchema = z.object({
  name: z.string().min(2).max(100),
  districtId: z.string().min(1),
  isActive: z.boolean().default(true),
});
export const updateUpazilaSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  districtId: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
});

export const createAreaSchema = z.object({
  name: z.string().min(2).max(100),
  upazilaId: z.string().min(1),
  isActive: z.boolean().default(true),
});
export const updateAreaSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  upazilaId: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
});

export const idParam = z.object({ id: z.string().min(1) });
export const divisionIdParam = z.object({ divisionId: z.string().min(1) });
export const districtIdParam = z.object({ districtId: z.string().min(1) });
export const upazilaIdParam = z.object({ upazilaId: z.string().min(1) });
export const slugParam = z.object({ slug: z.string().min(1) });
