import { describe, expect, it } from 'vitest';
import { sectionSchema, seoSchema, settingsSchema } from '@/schemas/cms.schema';
import { leadSchema, todayInDhaka, visitSchema } from '@/schemas/lead.schema';
import { propertySchema } from '@/schemas/property.schema';

const blank = {
  title: 'Flat in Banani', categoryId: 'c', propertyTypeId: 't', purpose: 'SALE', status: 'DRAFT', priceType: 'FIXED',
  price: '', areaSqft: '', bedrooms: '', bathrooms: '', balconies: '', floorNumber: '', totalFloors: '', parkingSpaces: '', yearBuilt: '',
  facing: '', shortDescription: '', description: '', address: '', latitude: '', longitude: '', areaId: null,
  isFeatured: false, isVerified: false, videoUrl: '', seoTitle: '', seoDescription: '', amenityIds: [],
};
const issues = (value: object) => propertySchema.safeParse({ ...blank, ...value }).error?.issues.map((i) => i.path[0]) ?? [];

describe('property form', () => {
  it('turns empty fields into null, never into 0', () => {
    const v = propertySchema.parse(blank);
    expect(v).toMatchObject({ price: null, yearBuilt: null, latitude: null, floorNumber: null, description: null, videoUrl: null });
  });
  it('reads numbers and keeps the ground floor', () => {
    expect(propertySchema.parse({ ...blank, price: '8500000', floorNumber: '0', totalFloors: '6' })).toMatchObject({ price: 8500000, floorNumber: 0, totalFloors: 6 });
  });
  it('points at the field that is wrong', () => {
    expect(issues({ title: 'ab' })).toEqual(['title']);
    expect(issues({ price: 'a lot' })).toEqual(['price']);
    expect(issues({ bedrooms: '2.5' })).toEqual(['bedrooms']);
    expect(issues({ floorNumber: '9', totalFloors: '6' })).toEqual(['floorNumber']);
    expect(issues({ videoUrl: 'javascript:alert(1)' })).toEqual(['videoUrl']);
  });
});

describe('contact forms', () => {
  it('needs only a name and a phone number', () => {
    expect(leadSchema.parse({ name: 'Rahim', phone: '01711-000000', email: '', message: '' })).toEqual({ name: 'Rahim', phone: '01711-000000', email: null, message: null });
    expect(leadSchema.safeParse({ name: 'Rahim', phone: 'call me', email: '', message: '' }).success).toBe(false);
  });
  it('accepts today or no day, but not the past', () => {
    const visit = { name: 'Rahim', phone: '01711000000', preferredTime: '', message: '' };
    expect(visitSchema.parse({ ...visit, preferredDate: '' }).preferredDate).toBeNull();
    expect(visitSchema.safeParse({ ...visit, preferredDate: todayInDhaka() }).success).toBe(true);
    expect(visitSchema.safeParse({ ...visit, preferredDate: '2020-01-01' }).success).toBe(false);
  });
});

it('lets settings be cleared', () => {
  const empty = Object.fromEntries(Object.keys(settingsSchema.shape).map((k) => [k, '']));
  expect(Object.values(settingsSchema.parse(empty)).every((v) => v === null)).toBe(true);
});

it('rejects unsafe button links', () => {
  const base = { title: '', subtitle: '', description: '', buttonText: '', sortOrder: '1', isEnabled: true };
  expect(sectionSchema.safeParse({ ...base, buttonUrl: '/contact' }).success).toBe(true);
  for (const buttonUrl of ['javascript:alert(1)', '//evil.example', 'contact']) expect(sectionSchema.safeParse({ ...base, buttonUrl }).success).toBe(false);
});

it('accepts uploaded images and full addresses, nothing else', () => {
  const ok = (ogImage: string) => seoSchema.safeParse({ metaTitle: '', metaDescription: '', keywords: '', ogImage }).success;
  for (const good of ['', '/uploads/a.jpg', '/demo/a.webp', 'https://res.cloudinary.com/x/a.jpg']) expect(ok(good)).toBe(true);
  for (const bad of ['a.jpg', '//evil.example/a.jpg', '/\\evil.example', 'javascript:alert(1)', 'data:image/png;base64,x']) expect(ok(bad)).toBe(false);
});
