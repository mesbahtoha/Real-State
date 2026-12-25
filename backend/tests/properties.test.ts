import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { api, as, createAdmin, createTaxonomy, prisma, resetDb, V1 } from './helpers';

let admin: ReturnType<typeof as>;
let tax: Awaited<ReturnType<typeof createTaxonomy>>;

const base = (over: object = {}) => ({
  title: 'Lake flat', categoryId: tax.category.id, propertyTypeId: tax.type.id, purpose: 'SALE', status: 'PUBLISHED', ...over,
});
const make = async (over: object = {}) => (await admin.post('/properties', base(over)).expect(201)).body.data;
const search = async (q: string) => (await api().get(`${V1}/properties?${q}`).expect(200)).body;

beforeAll(async () => {
  await resetDb();
  admin = as((await createAdmin()).token);
  tax = await createTaxonomy();
});
afterAll(() => prisma.$disconnect());

describe('writing listings', () => {
  it('accepts blank optional fields from a form', async () => {
    const p = await make({ title: 'Blank fields', price: '', areaSqft: '', yearBuilt: '', latitude: '', areaId: '', videoUrl: '' });
    expect(p).toMatchObject({ price: null, areaSqft: null, yearBuilt: null, latitude: null, areaId: null, videoUrl: null });
  });
  it('parses numeric strings and stores amenities', async () => {
    const p = await make({ title: 'Numbers', price: '8500000', bedrooms: '3', amenityIds: [tax.amenity.id, tax.amenity.id] });
    expect(Number(p.price)).toBe(8500000);
    expect(p.bedrooms).toBe(3);
    expect(p.amenities).toHaveLength(1);
  });
  it('PATCH changes only what it was sent', async () => {
    const p = await make({ title: 'Patch me', isFeatured: true, priceType: 'NEGOTIABLE', amenityIds: [tax.amenity.id], bedrooms: 2 });
    const res = await admin.patch(`/properties/${p.id}`, { bedrooms: null }).expect(200);
    expect(res.body.data).toMatchObject({
      status: 'PUBLISHED', isFeatured: true, priceType: 'NEGOTIABLE', bedrooms: null, slug: p.slug,
    });
    expect(res.body.data.amenities).toHaveLength(1);
    const cleared = await admin.patch(`/properties/${p.id}`, { amenityIds: [] }).expect(200);
    expect(cleared.body.data.amenities).toHaveLength(0);
  });
  it('gives equal titles different slugs and ids', async () => {
    const [a, b] = [await make({ title: 'Twin' }), await make({ title: 'Twin' })];
    expect([a.slug, b.slug]).toEqual(['twin', 'twin-2']);
    expect(a.propertyId).not.toBe(b.propertyId);
  });
  it('rejects bad references, bad floors and script links', async () => {
    await admin.post('/properties', base({ categoryId: 'missing' })).expect(400);
    await admin.post('/properties', base({ amenityIds: ['missing'] })).expect(400);
    await admin.post('/properties', base({ floorNumber: 9, totalFloors: 5 })).expect(422);
    await admin.post('/properties', base({ videoUrl: 'javascript:alert(1)' })).expect(422);
    const p = await make({ title: 'Floors', totalFloors: 5 });
    await admin.patch(`/properties/${p.id}`, { floorNumber: 9 }).expect(422);
  });
  it('validates status changes and records the first publish date', async () => {
    const p = await make({ title: 'Later', status: 'DRAFT' });
    expect(p.publishedAt).toBeNull();
    const pub = await admin.patch(`/properties/${p.id}/publish`).expect(200);
    expect(pub.body.data.publishedAt).toBeTruthy();
    await admin.patch(`/properties/${p.id}/status`, { status: 'NOPE' }).expect(422);
    await admin.patch('/properties/missing/publish').expect(404);
  });
});

describe('public visibility', () => {
  it('never exposes drafts or archived listings', async () => {
    const p = await make({ title: 'Secret draft', status: 'DRAFT' });
    await api().get(`${V1}/properties/${p.slug}`).expect(404);
    await api().get(`${V1}/properties/${p.slug}/similar`).expect(404);
    await api().post(`${V1}/properties/${p.id}/view`).expect(404);
    expect((await search('search=Secret')).meta.total).toBe(0);
    await api().get(`${V1}/properties?status=DRAFT`).expect(422);
  });
  it('does not leak lead counts', async () => {
    const res = await search('limit=1');
    expect(res.data[0]._count).toBeUndefined();
  });
  it('counts one view per visitor per hour', async () => {
    const p = await make({ title: 'Viewed' });
    expect((await api().post(`${V1}/properties/${p.id}/view`)).body.data.counted).toBe(true);
    expect((await api().post(`${V1}/properties/${p.id}/view`)).body.data.counted).toBe(false);
  });
});

describe('search, sort and paging', () => {
  beforeAll(async () => {
    await prisma.property.deleteMany();
    const other = await prisma.district.create({ data: { name: 'Sylhet', slug: 'sylhet', divisionId: tax.division.id } });
    const up = await prisma.upazila.create({ data: { name: 'Gulshan', slug: 'gulshan', districtId: other.id } });
    const sameSlug = await prisma.area.create({ data: { name: 'Banani', slug: 'banani', upazilaId: up.id } });
    await make({ title: 'Cheap', price: 100, bedrooms: 1, areaId: tax.area.id });
    await make({ title: 'Costly', price: 900, bedrooms: 4, areaId: sameSlug.id, purpose: 'RENT' });
    await make({ title: 'Ask us', priceType: 'CALL_FOR_PRICE' });
  });
  const titles = (r: { data: Array<{ title: string }> }) => r.data.map((d) => d.title);

  it('puts listings without a price last in both directions', async () => {
    expect(titles(await search('sort=price_asc'))).toEqual(['Cheap', 'Costly', 'Ask us']);
    expect(titles(await search('sort=price_desc'))).toEqual(['Costly', 'Cheap', 'Ask us']);
  });
  it('filters by price, bedrooms and purpose', async () => {
    expect(titles(await search('minPrice=500'))).toEqual(['Costly']);
    expect(titles(await search('bedrooms=2'))).toEqual(['Costly']);
    expect(titles(await search('purpose=SALE&maxPrice=500'))).toEqual(['Cheap']);
  });
  it('tells same-named areas apart by district', async () => {
    expect((await search('area=banani')).meta.total).toBe(2);
    expect(titles(await search('district=sylhet&area=banani'))).toEqual(['Costly']);
    expect(titles(await search('search=sylhet'))).toEqual(['Costly']);
  });
  it('pages without repeats', async () => {
    const [a, b] = [await search('limit=2&page=1'), await search('limit=2&page=2')];
    expect(a.meta).toMatchObject({ total: 3, totalPages: 2, hasNextPage: true });
    expect(new Set([...titles(a), ...titles(b)]).size).toBe(3);
  });
  it('rejects invalid queries and tolerates odd limits on shelves', async () => {
    await api().get(`${V1}/properties?limit=1000`).expect(422);
    await api().get(`${V1}/properties?minPrice=abc`).expect(422);
    await api().get(`${V1}/properties/latest?limit=abc`).expect(200);
  });
});

describe('images', () => {
  const png = Buffer.from('iVBORw0KGgo=', 'base64');
  const upload = (id: string) => admin.post(`/properties/${id}/images`);

  it('explains missing storage, wrong types and large files', async () => {
    const p = await make({ title: 'Images' });
    await upload(p.id).attach('images', png, { filename: 'a.png', contentType: 'image/png' }).expect(503);
    await upload(p.id).attach('images', png, { filename: 'a.gif', contentType: 'image/gif' }).expect(400);
    await upload(p.id).attach('images', Buffer.alloc(5 * 1024 * 1024 + 1), { filename: 'b.png', contentType: 'image/png' }).expect(413);
    await upload('missing').attach('images', png, { filename: 'a.png', contentType: 'image/png' }).expect(404);
    await upload(p.id).expect(400);
  });
  it('keeps exactly one cover through set and delete', async () => {
    const p = await make({ title: 'Cover' });
    const rows = await prisma.propertyImage.createManyAndReturn({
      data: [0, 1, 2].map((n) => ({ propertyId: p.id, url: `https://img.test/${n}.jpg`, sortOrder: n, isPrimary: n === 0 })),
    });
    await admin.patch(`/properties/${p.id}/images/${rows[2].id}`, { isPrimary: true }).expect(200);
    const list = (await search('search=Cover')).data[0];
    expect(list.images[0].url).toBe('https://img.test/2.jpg');
    await admin.delete(`/properties/${p.id}/images/${rows[2].id}`).expect(200);
    const left = await prisma.propertyImage.findMany({ where: { propertyId: p.id, isPrimary: true } });
    expect(left.map((i) => i.url)).toEqual(['https://img.test/0.jpg']);
    await admin
      .patch(`/properties/${p.id}/images/reorder`, { orders: [{ id: rows[0].id, sortOrder: 5 }, { id: rows[1].id, sortOrder: 0 }] })
      .expect(200);
  });
});
