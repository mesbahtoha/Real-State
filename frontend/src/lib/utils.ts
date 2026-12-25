import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number | string | null | undefined): string {
  if (price === null || price === undefined || price === '') return 'Call for price';
  const n = Number(price);
  if (Number.isNaN(n)) return 'Call for price';
  return `৳ ${n.toLocaleString('en-IN')}`;
}

export function formatDate(input: string | Date | null | undefined): string {
  if (!input) return '—';
  return new Date(input).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function buildWhatsAppUrl(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function propertyWhatsAppText(opts: { title: string; propertyId: string; url: string }): string {
  return `Hello, I am interested in:\n\n${opts.title}\nProperty ID: ${opts.propertyId}\n${opts.url}`;
}
