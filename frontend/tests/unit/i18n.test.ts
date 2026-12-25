import { describe, expect, it } from 'vitest';
import { ADMIN_BN } from '@/i18n/bn.admin';
import { SITE_BN } from '@/i18n/bn.site';
import { localHref, stripLang, translate } from '@/i18n/core';
import { leadSchema } from '@/schemas/lead.schema';
import { floorLabel, formatPrice, plural } from '@/lib/utils';
import { interfaceTexts } from './texts';

const bn = (text: string, vars?: Record<string, string | number>) => translate({ ...SITE_BN, ...ADMIN_BN }, text, vars);

describe('translate', () => {
  it('leaves English and unknown text alone', () => {
    expect(translate(null, 'Page 2 of 5')).toBe('Page 2 of 5');
    expect(translate(null, 'About {name}', { name: 'X' })).toBe('About X');
    expect(bn('South-facing flat, Road 27')).toBe('South-facing flat, Road 27');
    expect(bn('constructor')).toBe('constructor');
  });
  it('writes numbers in Bangla', () => {
    expect(bn(plural(17, 'property', 'properties'))).toBe('১৭টি প্রপার্টি');
    expect(bn(formatPrice(32500000))).toBe('৳ ৩.২৫ কোটি');
    expect(bn(formatPrice(65000, 'PER_MONTH'))).toBe('৳ ৬৫,০০০ / মাস');
    expect(bn(`${floorLabel(7)} of a 10-floor building`)).toBe('ফ্লোর ৭, ভবনে মোট ১০টি ফ্লোর');
  });
  it('knows every price, floor and size the site can show', () => {
    for (const type of [null, 'PER_MONTH', 'PER_SQFT', 'CALL_FOR_PRICE']) for (const n of [120, 250000, 32500000]) expect(bn(formatPrice(n, type))).not.toMatch(/[a-z]/i);
    for (const n of [0, 1, 2, 3, 11]) expect(bn(floorLabel(n))).not.toMatch(/[a-z]/i);
  });
});

it('addresses keep their language', () => {
  expect(localHref('en', '/about')).toBe('/about');
  expect(localHref('bn', '/')).toBe('/bn');
  expect(localHref('bn', '/properties?a=1')).toBe('/bn/properties?a=1');
  for (const same of ['/bn/about', '/admin/login', '/uploads/a.webp', '#main', 'https://example.com', '//example.com']) expect(localHref('bn', same)).toBe(same);
  expect([stripLang('/bn'), stripLang('/bn/about'), stripLang('/en/about'), stripLang('/bnx')]).toEqual(['/', '/about', '/about', '/bnx']);
});

it('phone numbers can be typed with Bangla digits', () => {
  expect(leadSchema.parse({ name: 'Rahim', phone: '০১৭১১-০০০০০০' }).phone).toBe('01711-000000');
});

it('every text of the site and the admin area has a Bangla translation', () => {
  const shapes = new Set(Object.keys({ ...SITE_BN, ...ADMIN_BN }).map((key) => key.replace(/\d+(?:,\d+)*(?:\.\d+)?/g, '#')));
  // Read by programs, or put together from parts that are checked above.
  const ignore = /^(Asia\/Dhaka|# needs at least # characters|Enter #|#\+? ?of a #-floor building|in total)$/;
  expect([...interfaceTexts()].filter(([text]) => !shapes.has(text) && !ignore.test(text))).toEqual([]);
});

it('translations keep the numbers and names of the original', () => {
  const marks = (text: string) => (text.match(/#|\{\w+\}/g) ?? []).sort().join();
  const wrong = Object.entries({ ...SITE_BN, ...ADMIN_BN }).filter(([en, translated]) => marks(en) !== marks(translated));
  expect(wrong).toEqual([]);
});
