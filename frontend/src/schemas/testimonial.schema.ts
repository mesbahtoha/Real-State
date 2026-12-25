import { z } from 'zod';

export const testimonialSchema = z.object({
  name: z.string().min(2).max(100),
  designation: z.string().max(200).optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  review: z.string().min(3).max(5000),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export const faqSchema = z.object({
  question: z.string().min(3).max(500),
  answer: z.string().min(3).max(5000),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});
