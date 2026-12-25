import { z } from 'zod';

/** Treats '' as "clear this field" so an edit form can empty an optional value. */
const emptyToNull = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v);

export const optionalText = (max: number) => z.preprocess(emptyToNull, z.string().trim().max(max).nullable().optional());
export const optionalUrl = () =>
  z.preprocess(emptyToNull, z.url({ protocol: /^https?$/, message: 'Must be a valid http(s) URL' }).nullable().optional());
/** A photo: a full address, or a path on the site such as /uploads/photo.jpg. */
export const optionalImage = () =>
  z.preprocess(
    emptyToNull,
    z.string().trim().max(2000).regex(/^(\/(?![/\\])|https?:\/\/)\S+$/, 'Must be an uploaded image or a full http(s) address').nullable().optional()
  );
export const optionalEmail = () => z.preprocess(emptyToNull, z.email('Enter a valid email address').nullable().optional());
export const optionalId = () => z.preprocess(emptyToNull, z.string().min(1).nullable().optional());
export const optionalNumber = (schema: z.ZodType<number>) =>
  z.preprocess((v) => {
    const n = emptyToNull(v);
    return typeof n === 'string' ? Number(n) : n;
  }, schema.nullable().optional());

export const phoneNumber = z
  .string()
  .trim()
  .regex(/^[+\d][\d\s-]{6,20}$/, 'Enter a valid phone number');

export const idParam = z.object({ id: z.string().min(1) });

export const paginationQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});
