import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Teach the merger our own font sizes, or it mistakes text-hero for a colour and drops it.
const merge = extendTailwindMerge({ extend: { classGroups: { 'font-size': [{ text: ['hero', 'title'] }] } } });

export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs));
}

type Price = number | string | null | undefined;

const PRICE_SUFFIX: Record<string, string> = { PER_MONTH: ' / month', PER_SQFT: ' / sq ft' };

const amountOf = (price: Price) => {
  if (price === null || price === undefined || price === '') return null;
  const n = Number(price);
  return Number.isFinite(n) ? n : null;
};

const trimZeros = (n: number) => String(Number(n.toFixed(2)));

/** Short price the way it is spoken in Bangladesh: ৳ 1.25 crore, ৳ 85 lakh, ৳ 65,000 / month. */
export function formatPrice(price: Price, priceType?: string | null): string {
  const n = amountOf(price);
  if (n === null || priceType === 'CALL_FOR_PRICE') return 'Call for price';
  // Rounded first, so ৳ 99,99,999 reads as 1 crore and not "100 lakh".
  const text =
    n >= 9_999_500 ? `${trimZeros(n / 1e7)} crore` : n >= 1e5 ? `${trimZeros(n / 1e5)} lakh` : n.toLocaleString('en-IN');
  return `৳ ${text}${PRICE_SUFFIX[priceType ?? ''] ?? ''}`;
}

/** Every digit, for the listing page: ৳ 1,25,00,000 */
export function formatPriceExact(price: Price): string | null {
  const n = amountOf(price);
  return n === null ? null : `৳ ${n.toLocaleString('en-IN')}`;
}

export function formatArea(sqft: Price): string | null {
  const n = amountOf(sqft);
  return n ? `${n.toLocaleString('en-IN')} sq ft` : null;
}

export function floorLabel(floor: number): string {
  if (floor === 0) return 'Ground floor';
  const tens = floor % 100;
  const suffix = tens >= 11 && tens <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[floor % 10] ?? 'th';
  return `${floor}${suffix} floor`;
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n.toLocaleString('en-IN')} ${n === 1 ? one : many}`;
}

export function formatDate(input: string | Date | null | undefined): string {
  if (!input) return '—';
  return new Date(input).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(input: string | Date): string {
  return new Date(input).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

/** 8801711000000 and 01711000000 both read as +880 1711-000000. Other formats are left as typed. */
export function formatPhone(phone: string): string {
  const m = phone.replace(/[\s-]/g, '').match(/^\+?(?:88)?0?(1\d{3})(\d{6})$/);
  return m ? `+880 ${m[1]}-${m[2]}` : phone;
}

/** What a tel: link needs: digits, with a plus before the country code. */
export function phoneHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  return `tel:${/^880\d/.test(digits) ? '+' : ''}${digits}`;
}

/** Local numbers such as 01711-000000 get the country code WhatsApp needs. */
export function buildWhatsAppUrl(phone: string, text: string): string {
  let digits = phone.replace(/\D/g, '');
  if (/^01\d{9}$/.test(digits)) digits = `88${digits}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function propertyWhatsAppText(opts: { title: string; propertyId: string; url: string }): string {
  return `Hello, I am interested in:\n\n${opts.title}\nProperty ID: ${opts.propertyId}\n${opts.url}`;
}

/** Only plain web links and site paths are safe to put in an href that comes from the CMS. */
export function safeHref(url: string | null | undefined, fallback: string): string {
  return url && /^(\/(?!\/)|https?:\/\/)/.test(url) ? url : fallback;
}

/** JSON for a <script> tag, with "<" escaped so listing text cannot close the tag. */
export function jsonLd(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}
