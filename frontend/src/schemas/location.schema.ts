import { z } from 'zod';

export const divisionSchema = z.object({ name: z.string().min(2).max(100) });
export const districtSchema = z.object({
  name: z.string().min(2).max(100),
  divisionId: z.string().min(1, 'Division is required'),
});
export const upazilaSchema = z.object({
  name: z.string().min(2).max(100),
  districtId: z.string().min(1, 'District is required'),
});
export const areaSchema = z.object({
  name: z.string().min(2).max(100),
  upazilaId: z.string().min(1, 'Upazila is required'),
});
