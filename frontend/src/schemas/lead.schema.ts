import { z } from 'zod';
import { blankableEmail, blankableText, phone } from './fields';

const person = {
  name: z.string().trim().min(2, 'Enter your name').max(100),
  phone,
  message: blankableText(2000),
};

export const leadSchema = z.object({ ...person, email: blankableEmail() });

export const visitSchema = z.object({
  ...person,
  preferredDate: z.preprocess(
    (v) => v || null,
    z
      .string()
      .refine((d) => d >= todayInDhaka(), 'Choose today or a later date')
      .nullable()
  ),
  preferredTime: blankableText(50),
});

/** YYYY-MM-DD in Bangladesh, whatever the visitor's own time zone. */
export function todayInDhaka(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());
}
