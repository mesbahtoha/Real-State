import { z } from 'zod';
import { optionalText } from '../../utils/validation';

const fields = {
  name: z.string().trim().min(2).max(100),
  icon: optionalText(100),
};

export const createAmenitySchema = z.object({ ...fields, isActive: z.boolean().default(true) });
export const updateAmenitySchema = z.object({ ...fields, isActive: z.boolean() }).partial();
