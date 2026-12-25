import { z } from 'zod';
import { optionalText } from '../../utils/validation';

const fields = { name: z.string().trim().min(2).max(100), description: optionalText(2000) };

export const createPropertyTypeSchema = z.object({ ...fields, isActive: z.boolean().default(true) });
export const updatePropertyTypeSchema = z.object({ ...fields, isActive: z.boolean() }).partial();
