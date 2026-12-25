import { z } from 'zod';

export const faqSchema = z.object({
  question: z.string().min(3).max(500),
  answer: z.string().min(3).max(5000),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});
export type FaqInput = z.infer<typeof faqSchema>;
