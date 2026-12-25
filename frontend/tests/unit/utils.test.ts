import { describe, expect, it } from 'vitest';
import {
  buildWhatsAppUrl, cn, floorLabel, formatArea, formatPhone, formatPrice, formatPriceExact, jsonLd, phoneHref, plural, safeHref,
} from '@/lib/utils';

describe('formatPrice', () => {
  it.each([
    [32500000, 'NEGOTIABLE', '৳ 3.25 crore'],
    ['8900000', 'FIXED', '৳ 89 lakh'],
    [65000, 'PER_MONTH', '৳ 65,000 / month'],
    [180000, 'PER_MONTH', '৳ 1.8 lakh / month'],
    [120, 'PER_SQFT', '৳ 120 / sq ft'],
    [9999999, 'FIXED', '৳ 1 crore'],
    [0, 'FIXED', '৳ 0'],
  ])('%s %s -> %s', (price, type, text) => expect(formatPrice(price, type)).toBe(text));

  it('asks visitors to call when there is no price to show', () => {
    expect(formatPrice(null)).toBe('Call for price');
    expect(formatPrice('')).toBe('Call for price');
    expect(formatPrice(5000000, 'CALL_FOR_PRICE')).toBe('Call for price');
  });

  it('keeps every digit in the exact price', () => {
    expect(formatPriceExact('32500000')).toBe('৳ 3,25,00,000');
    expect(formatPriceExact(undefined)).toBeNull();
  });
});

describe('labels', () => {
  it('names floors', () => {
    expect([0, 1, 2, 3, 4, 11, 12, 13, 21, 111].map(floorLabel)).toEqual([
      'Ground floor', '1st floor', '2nd floor', '3rd floor', '4th floor', '11th floor', '12th floor', '13th floor', '21st floor', '111th floor',
    ]);
  });
  it('counts', () => {
    expect(plural(1, 'property', 'properties')).toBe('1 property');
    expect(plural(0, 'photo')).toBe('0 photos');
  });
  it('hides an unknown size', () => {
    expect(formatArea('1650')).toBe('1,650 sq ft');
    expect(formatArea(null)).toBeNull();
  });
});

describe('phone numbers', () => {
  it.each(['8801711000000', '+8801711000000', '01711000000', '01711-000000'])('reads %s', (n) => expect(formatPhone(n)).toBe('+880 1711-000000'));
  it('leaves other numbers alone', () => expect(formatPhone('09666 123456')).toBe('09666 123456'));
  it('builds tel links', () => {
    expect(phoneHref('880 1711-000000')).toBe('tel:+8801711000000');
    expect(phoneHref('01711-000000')).toBe('tel:01711000000');
  });
  it('adds the country code WhatsApp needs', () => {
    expect(buildWhatsAppUrl('01711-000000', 'Hi & bye')).toBe('https://wa.me/8801711000000?text=Hi%20%26%20bye');
  });
});

describe('safety', () => {
  it('only allows web links and site paths', () => {
    expect(safeHref('/contact', '/')).toBe('/contact');
    expect(safeHref('https://example.com', '/')).toBe('https://example.com');
    for (const bad of ['javascript:alert(1)', '//evil.example', 'data:text/html,x', '', null]) expect(safeHref(bad, '/safe')).toBe('/safe');
  });
  it('cannot be used to close a script tag', () => {
    expect(jsonLd({ name: '</script><script>alert(1)</script>' }).__html).not.toContain('<');
  });
});

it('keeps a custom font size next to a colour', () => {
  expect(cn('text-hero', 'text-ink')).toBe('text-hero text-ink');
  expect(cn('px-4', 'px-2')).toBe('px-2');
});
