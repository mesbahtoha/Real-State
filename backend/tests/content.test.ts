import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { api, as, createAdmin, createTaxonomy, prisma, resetDb, V1 } from './helpers';

let admin: ReturnType<typeof as>;
let tax: Awaited<ReturnType<typeof createTaxonomy>>;
let propertyId: string;

beforeAll(async () => {
  await resetDb();
  admin = as((await createAdmin()).token);
  tax = await createTaxonomy();
  const p = await admin.post('/properties', {
    title: 'Listed', categoryId: tax.category.id, propertyTypeId: tax.type.id, purpose: 'SALE', status: 'PUBLISHED', areaId: tax.area.id,
  });
  propertyId = p.body.data.id;
});
afterAll(() => prisma.$disconnect());

describe('leads and visits', () => {
  const person = { name: 'Rahim', phone: '+880 1711-000000' };

  it('accepts a visit without a date and rejects a past one', async () => {
    await api().post(`${V1}/visit-requests`).send({ ...person, propertyId, email: '', preferredDate: '', preferredTime: '' }).expect(201);
    const past = await api().post(`${V1}/visit-requests`).send({ ...person, preferredDate: '2020-01-01' }).expect(422);
    expect(past.body.errors[0]).toMatchObject({ field: 'preferredDate' });
    await api().post(`${V1}/visit-requests`).send({ ...person, preferredDate: 'garbage' }).expect(422);
  });
  it('stores a lead but returns no personal data', async () => {
    const res = await api().post(`${V1}/leads`).send({ ...person, propertyId, message: 'Hello' }).expect(201);
    expect(Object.keys(res.body.data).sort()).toEqual(['createdAt', 'id']);
    await api().post(`${V1}/leads`).send({ ...person, phone: 'abc' }).expect(422);
    await api().post(`${V1}/leads`).send({ ...person, propertyId: 'missing' }).expect(400);
    await api().post(`${V1}/leads/whatsapp-click`).send({ propertyId }).expect(201);
    await api().post(`${V1}/leads/whatsapp-click`).send({}).expect(201);
  });
  it('lets admins filter, update and delete', async () => {
    const list = await admin.get('/leads?status=NEW').expect(200);
    expect(list.body.meta.total).toBe(3);
    const id = list.body.data[0].id;
    await admin.patch(`/leads/${id}/status`, { status: 'CONTACTED' }).expect(200);
    await admin.delete(`/leads/${id}`).expect(200);
    await admin.delete(`/leads/${id}`).expect(404);
    const visits = await admin.get('/visit-requests').expect(200);
    await admin.patch(`/visit-requests/${visits.body.data[0].id}/status`, { status: 'CONFIRMED' }).expect(200);
    const dash = await admin.get('/dashboard').expect(200);
    expect(dash.body.data.visitRequests.confirmed).toBe(1);
  });
});

describe('website settings', () => {
  it('saves a full form that contains empty and null values', async () => {
    const current = (await api().get(`${V1}/settings`).expect(200)).body.data;
    const saved = await admin.patch('/settings', { ...current, siteName: 'Basha', logoUrl: null, faviconUrl: '', email: '' }).expect(200);
    expect(saved.body.data).toMatchObject({ siteName: 'Basha', logoUrl: null, faviconUrl: null, email: null });
    await admin.patch('/settings', { email: 'nope' }).expect(422);
  });
  it('shows only active social links', async () => {
    const made = await admin.post('/social-links', { platform: 'Facebook', url: 'https://facebook.com/x' }).expect(201);
    await admin.post('/social-links', { platform: 'facebook', url: 'https://facebook.com/y' }).expect(409);
    await admin.patch(`/social-links/${made.body.data.id}`, { isActive: false }).expect(200);
    expect((await api().get(`${V1}/social-links`)).body.data).toHaveLength(0);
  });
  it('updates homepage sections and SEO', async () => {
    await prisma.homepageSection.create({ data: { sectionKey: 'hero', title: 'Old' } });
    const res = await admin.patch('/homepage/sections/hero', { title: 'New', subtitle: '', buttonUrl: '/contact' }).expect(200);
    expect(res.body.data).toMatchObject({ title: 'New', subtitle: null, isEnabled: true });
    await admin.patch('/homepage/sections/hero', { buttonUrl: 'javascript:alert(1)' }).expect(422);
    await admin.patch('/homepage/sections/hero', { buttonUrl: '//evil.example' }).expect(422);
    await admin.patch('/homepage/sections/none', { title: 'x' }).expect(404);
    await admin.patch('/homepage/sections/hero', { isEnabled: false }).expect(200);
    expect((await api().get(`${V1}/homepage`)).body.data).toHaveLength(0);
    await admin.patch('/seo/home', { metaTitle: 'Home' }).expect(200);
    expect((await api().get(`${V1}/seo/home`).expect(200)).body.data.metaTitle).toBe('Home');
  });
});

describe.each([
  ['faqs', { question: 'Is it open?', answer: 'Yes it is.' }, { answer: 'No longer.' }],
  ['testimonials', { name: 'Karim', review: 'Helpful team.', rating: 5 }, { review: 'Very helpful team.' }],
])('%s', (path, body, change) => {
  it('creates, edits, hides and deletes', async () => {
    const id = (await admin.post(`/${path}`, body).expect(201)).body.data.id;
    await admin.patch(`/${path}/${id}/toggle`).expect(200);
    const edited = await admin.patch(`/${path}/${id}`, change).expect(200);
    expect(edited.body.data).toMatchObject({ ...change, isActive: false });
    expect((await api().get(`${V1}/${path}`)).body.data).toHaveLength(0);
    await admin.delete(`/${path}/${id}`).expect(200);
    await admin.patch(`/${path}/${id}`, change).expect(404);
  });
});

describe('taxonomy', () => {
  it('counts only visible listings and hides inactive categories', async () => {
    await admin
      .post('/properties', { title: 'Hidden', categoryId: tax.category.id, propertyTypeId: tax.type.id, purpose: 'SALE' })
      .expect(201);
    const pub = (await api().get(`${V1}/categories`)).body.data[0];
    expect(pub._count.properties).toBe(1);
    await admin.delete(`/categories/${tax.category.id}`).expect(400);
    await admin.patch(`/categories/${tax.category.id}/toggle`).expect(200);
    await api().get(`${V1}/categories/residential`).expect(404);
    await admin.patch(`/categories/${tax.category.id}/toggle`).expect(200);
    const props = await api().get(`${V1}/categories/residential/properties`).expect(200);
    expect(props.body.meta.total).toBe(1);
  });
  it('clears an image and keeps other fields on edit', async () => {
    const made = (await admin.post('/categories', { name: 'Land', imageUrl: 'https://img.test/a.jpg', sortOrder: 4 }).expect(201)).body.data;
    const res = await admin.patch(`/categories/${made.id}`, { imageUrl: '' }).expect(200);
    expect(res.body.data).toMatchObject({ imageUrl: null, sortOrder: 4, isActive: true });
  });
  it.each(['amenities', 'property-types'])('manages %s', async (path) => {
    const id = (await admin.post(`/${path}`, { name: 'Roof garden' }).expect(201)).body.data.id;
    const res = await admin.patch(`/${path}/${id}`, { name: 'Rooftop garden' }).expect(200);
    expect(res.body.data).toMatchObject({ slug: 'rooftop-garden', isActive: true });
    await admin.delete(`/${path}/${id}`).expect(200);
    await admin.delete(`/${path}/${id}`).expect(404);
  });
});

describe('locations', () => {
  it('returns the tree with listing counts', async () => {
    const tree = (await api().get(`${V1}/locations/tree`).expect(200)).body.data;
    expect(tree[0].districts[0]).toMatchObject({ slug: 'dhaka', propertyCount: 1 });
    const d = (await api().get(`${V1}/locations/districts/dhaka`).expect(200)).body.data;
    expect(d.upazilas[0].areas[0].name).toBe('Banani');
    await api().get(`${V1}/locations/districts/atlantis`).expect(404);
  });
  it('creates down the hierarchy and refuses to orphan children', async () => {
    const div = (await admin.post('/locations/divisions', { name: 'Khulna' }).expect(201)).body.data;
    const dist = (await admin.post('/locations/districts', { name: 'Khulna', divisionId: div.id }).expect(201)).body.data;
    const upa = (await admin.post('/locations/upazilas', { name: 'Dumuria', districtId: dist.id }).expect(201)).body.data;
    const area = (await admin.post('/locations/areas', { name: 'Bazar', upazilaId: upa.id }).expect(201)).body.data;
    await admin.post('/locations/areas', { name: 'Bazar', upazilaId: 'missing' }).expect(400);
    await admin.delete(`/locations/divisions/${div.id}`).expect(400);
    await admin.delete(`/locations/districts/${dist.id}`).expect(400);
    await admin.delete(`/locations/upazilas/${upa.id}`).expect(400);
    await admin.delete(`/locations/areas/${tax.area.id}`).expect(400);
    const renamed = await admin.patch(`/locations/areas/${area.id}`, { name: 'Old Bazar' }).expect(200);
    expect(renamed.body.data.slug).toBe('old-bazar');
    await admin.delete(`/locations/areas/${area.id}`).expect(200);
    await admin.delete(`/locations/upazilas/${upa.id}`).expect(200);
    await admin.delete(`/locations/districts/${dist.id}`).expect(200);
    await admin.delete(`/locations/divisions/${div.id}`).expect(200);
  });
});

describe('logs, media and analytics', () => {
  it('records activity and validates its filters', async () => {
    const logs = await admin.get('/activity-logs?entity=FAQ').expect(200);
    expect(logs.body.meta.total).toBe(4);
    await admin.get('/activity-logs?action=NOPE').expect(422);
    await admin.get('/activity-logs?dateFrom=nonsense').expect(422);
  });
  it('explains missing media storage', async () => {
    const png = Buffer.from('iVBORw0KGgo=', 'base64');
    await admin.post('/media/upload').attach('files', png, { filename: 'a.png', contentType: 'image/png' }).expect(503);
    await admin.post('/media/upload').attach('files', png, { filename: 'a.exe', contentType: 'application/x-msdownload' }).expect(400);
    await admin.get('/media').expect(200);
  });
  it('serves every analytics report', async () => {
    for (const r of ['overview', 'properties', 'leads', 'views']) await admin.get(`/analytics/${r}`).expect(200);
  });
});

it('explains a delete the database itself refuses', async () => {
  // Simulates a listing that is added between the check and the delete.
  const count = vi.spyOn(prisma.property, 'count').mockResolvedValueOnce(0 as never);
  const res = await admin.delete(`/categories/${tax.category.id}`).expect(400);
  expect(res.body.message).toMatch(/still in use|Related record/);
  count.mockRestore();
});
