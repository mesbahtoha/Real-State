import { z } from 'zod';
import { blankableEmail, blankableImage, blankableNumber, blankableText, requiredText, sortOrder } from './fields';

export const testimonialSchema = z.object({
  name: requiredText('Name', 2, 100),
  designation: blankableText(200),
  imageUrl: blankableImage(),
  review: requiredText('Review', 3, 5000),
  rating: blankableNumber(z.number('Enter 1 to 5').int('Enter 1 to 5').min(1, 'Enter 1 to 5').max(5, 'Enter 1 to 5')),
  sortOrder,
});

export const faqSchema = z.object({
  question: requiredText('Question', 3, 500),
  answer: requiredText('Answer', 3, 5000),
  sortOrder,
});

export const socialSchema = z.object({
  platform: requiredText('Platform', 2, 50),
  url: z.url({ protocol: /^https?$/, message: 'Enter a full address starting with https://' }),
  sortOrder,
});

export const sectionSchema = z.object({
  title: blankableText(300),
  subtitle: blankableText(500),
  description: blankableText(5000),
  buttonText: blankableText(100),
  buttonUrl: z.preprocess(
    (v) => (v === '' || v === undefined ? null : v),
    z
      .string()
      .max(500)
      .regex(/^(\/(?!\/)|https?:\/\/)/, 'Use a path like /contact or a full https:// address')
      .nullable()
  ),
  sortOrder: z.coerce.number('Enter a whole number').int('Enter a whole number').min(0, 'Cannot be negative'),
  isEnabled: z.boolean(),
});

export const seoSchema = z.object({
  metaTitle: blankableText(200),
  metaDescription: blankableText(500),
  keywords: blankableText(500),
  ogImage: blankableImage(),
});

export const settingsSchema = z.object({
  siteName: blankableText(200),
  siteTitle: blankableText(300),
  siteDescription: blankableText(1000),
  logoUrl: blankableImage(),
  faviconUrl: blankableImage(),
  phone: blankableText(30),
  whatsappNumber: blankableText(30),
  email: blankableEmail(),
  address: blankableText(1000),
  openingHours: blankableText(300),
});
