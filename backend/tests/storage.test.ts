import { existsSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

// Read once when the API is loaded, so they are set before the imports below run.
vi.hoisted(() => {
  process.env.CACHE_SECONDS = '60';
  process.env.UPLOAD_DIR = `${process.env.TEMP ?? process.env.TMPDIR ?? '/tmp'}/estate-uploads-${process.pid}-${Date.now()}`;
});
import { api, as, createAdmin, createTaxonomy, prisma, resetDb, V1 } from './helpers';

const dir = path.resolve(process.env.UPLOAD_DIR!);
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
let superAdmin: Awaited<ReturnType<typeof createAdmin>>;
let admin: ReturnType<typeof as>;
let tax: Awaited<ReturnType<typeof createTaxonomy>>;
let propertyId: string;

beforeAll(async () => {
  await resetDb();
  superAdmin = await createAdmin();
  admin = as(superAdmin.token);
  tax = await createTaxonomy();
  const made = await admin.post('/properties', {
    title: 'Photo flat', categoryId: tax.category.id, propertyTypeId: tax.type.id, purpose: 'SALE', status: 'PUBLISHED',
  });
  propertyId = made.body.data.id;
});
afterAll(async () => {
  await prisma.$disconnect();
  // Only ever the folder made for this run.
  if (dir.includes('estate-uploads-')) rmSync(dir, { recursive: true, force: true });
});

describe('photos without Vercel Blob', () => {
  it('are saved, served, shown to visitors and deleted with the photo', async () => {
    const res = await admin.post(`/properties/${propertyId}/images`).attach('images', png, { filename: '../../evil.html', contentType: 'image/png' }).expect(201);
    const [image] = res.body.data;
    expect(image).toMatchObject({ isPrimary: true });
    expect(image.url).toMatch(/^\/uploads\/[\w-]{36}\.png$/);
    const file = await api().get(image.url).expect(200);
    expect(file.headers['content-type']).toBe('image/png');
    expect((await api().get(`${V1}/properties/photo-flat`).expect(200)).body.data.images).toHaveLength(1);

    await admin.delete(`/properties/${propertyId}/images/${image.id}`).expect(200);
    await api().get(image.url).expect(404);
    expect(readdirSync(dir)).toEqual([]);
  });
  it('are refused when the content is not an image', async () => {
    const res = await admin.post('/media/upload').attach('files', Buffer.from('<script>alert(1)</script>'), { filename: 'a.png', contentType: 'image/png' }).expect(400);
    expect(res.body.message).toMatch(/not a readable/);
    expect(existsSync(dir) ? readdirSync(dir) : []).toEqual([]);
  });
  it('can be used as a category image, a logo and a sharing image', async () => {
    const [{ url }] = (await admin.post('/media/upload').attach('files', png, { filename: 'a.png', contentType: 'image/png' }).expect(201)).body.data;
    await admin.patch(`/categories/${tax.category.id}`, { imageUrl: url }).expect(200);
    await admin.patch('/settings', { logoUrl: url }).expect(200);
    await admin.patch('/seo/home', { ogImage: url }).expect((r) => expect([200, 404]).toContain(r.status));
    for (const bad of ['//evil.example/a.png', 'javascript:alert(1)', '/\\evil.example']) await admin.patch('/settings', { logoUrl: bad }).expect(422);
  });
});

describe('answers kept in memory', () => {
  it('are reused, and dropped as soon as an admin changes something', async () => {
    const names = async () => (await api().get(`${V1}/categories`).expect(200)).body.data.map((c: { name: string }) => c.name);
    expect(await names()).toEqual(['Residential']);
    // Written behind the API's back: the kept answer is still used.
    await prisma.category.update({ where: { id: tax.category.id }, data: { name: 'Homes' } });
    expect(await names()).toEqual(['Residential']);
    await admin.patch(`/categories/${tax.category.id}`, { description: 'Flats' }).expect(200);
    expect(await names()).toEqual(['Homes']);
  });
  it('never keep a deactivated or demoted admin signed in', async () => {
    const temp = await createAdmin('ADMIN', 'temp@test.dev');
    await as(temp.token).get('/dashboard').expect(200);
    await admin.patch(`/admins/${temp.admin.id}`, { isActive: false }).expect(200);
    await as(temp.token).get('/dashboard').expect(401);
  });
});
