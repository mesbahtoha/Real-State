import { z } from 'zod';

const blankToNull = (v: unknown) => (v === undefined || (typeof v === 'string' && v.trim() === '') ? null : v);

/** Form fields hold '' when empty. These turn that into null, so saving can also clear a value. */
export const blankableText = (max: number) => z.preprocess(blankToNull, z.string().trim().max(max, `Keep this under ${max} characters`).nullable());
export const blankableUrl = () =>
  z.preprocess(blankToNull, z.url({ protocol: /^https?$/, message: 'Enter a full address starting with https://' }).nullable());
/** A photo: one uploaded here (/uploads/photo.jpg) or a full address. */
export const blankableImage = () =>
  z.preprocess(blankToNull, z.string().trim().max(2000).regex(/^(\/(?![/\\])|https?:\/\/)\S+$/, 'Upload an image, or choose one from Media').nullable());
export const blankableEmail = () => z.preprocess(blankToNull, z.email('Enter a valid email address').nullable());
export const blankableNumber = (schema: z.ZodNumber = z.number()) =>
  z.preprocess((v) => {
    const value = blankToNull(v);
    return typeof value === 'string' ? Number(value) : value;
  }, schema.nullable());

export const requiredText = (label: string, min: number, max: number) =>
  z.string().trim().min(min, min > 1 ? `${label} needs at least ${min} characters` : `Enter ${label.toLowerCase()}`).max(max, `Keep this under ${max} characters`);

/** Bangla keyboards type ০–৯. The API and the phone network expect 0–9. */
export const latinDigits = (text: string) => text.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));

export const phone = z.string().trim().overwrite(latinDigits).regex(/^[+\d][\d\s-]{6,20}$/, 'Enter a phone number, for example 01711-000000');
export const sortOrder = z.coerce.number('Enter a whole number').int('Enter a whole number').default(0);
