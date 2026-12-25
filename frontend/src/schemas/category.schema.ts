import { z } from 'zod';
import { blankableText, blankableUrl, requiredText, sortOrder } from './fields';

export const nameSchema = z.object({ name: requiredText('Name', 2, 100) });
export const categorySchema = nameSchema.extend({ description: blankableText(2000), imageUrl: blankableUrl(), sortOrder });
export const propertyTypeSchema = nameSchema.extend({ description: blankableText(2000) });
