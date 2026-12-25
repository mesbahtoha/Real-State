import { z } from 'zod';

const name = z.string().trim().min(2).max(100);
const parentId = z.string().min(1);

export const createDivisionSchema = z.object({ name });
export const updateDivisionSchema = z.object({ name, isActive: z.boolean() }).partial();

export const createDistrictSchema = z.object({ name, divisionId: parentId, isActive: z.boolean().default(true) });
export const updateDistrictSchema = z.object({ name, divisionId: parentId, isActive: z.boolean() }).partial();

export const createUpazilaSchema = z.object({ name, districtId: parentId, isActive: z.boolean().default(true) });
export const updateUpazilaSchema = z.object({ name, districtId: parentId, isActive: z.boolean() }).partial();

export const createAreaSchema = z.object({ name, upazilaId: parentId, isActive: z.boolean().default(true) });
export const updateAreaSchema = z.object({ name, upazilaId: parentId, isActive: z.boolean() }).partial();

export const divisionIdParam = z.object({ divisionId: parentId });
export const districtIdParam = z.object({ districtId: parentId });
export const upazilaIdParam = z.object({ upazilaId: parentId });
export const slugParam = z.object({ slug: z.string().min(1) });
