import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { api, as, createAdmin, PASSWORD, prisma, resetDb, V1 } from './helpers';

let superAdmin: Awaited<ReturnType<typeof createAdmin>>;
let editor: Awaited<ReturnType<typeof createAdmin>>;

beforeAll(async () => {
  await resetDb();
  superAdmin = await createAdmin('SUPER_ADMIN');
  editor = await createAdmin('EDITOR');
});
afterAll(() => prisma.$disconnect());

describe('health and errors', () => {
  it('reports a healthy database', async () => {
    const res = await api().get('/health').expect(200);
    expect(res.body.database).toBe('up');
  });
  it('returns JSON for unknown routes and malformed bodies', async () => {
    expect((await api().get(`${V1}/nope`).expect(404)).body.success).toBe(false);
    const bad = await api().post(`${V1}/leads`).set('Content-Type', 'application/json').send('{"name":').expect(400);
    expect(bad.body.message).toMatch(/valid JSON/);
  });
  it('only allows the configured origin', async () => {
    const ok = await api().get('/health').set('Origin', 'http://localhost:3000');
    expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    const other = await api().get('/health').set('Origin', 'https://evil.example');
    expect(other.headers['access-control-allow-origin']).toBeUndefined();
  });
});

describe('login and session', () => {
  it('signs in regardless of email case and sets an httpOnly cookie', async () => {
    const res = await api().post(`${V1}/auth/login`).send({ email: 'Super_Admin@Test.dev', password: PASSWORD }).expect(200);
    const cookie = res.headers['set-cookie'][0];
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
    const me = await api().get(`${V1}/auth/me`).set('Cookie', cookie.split(';')[0]).expect(200);
    expect(me.body.data.admin.role).toBe('SUPER_ADMIN');
  });
  it('gives the same answer for a wrong password and an unknown email', async () => {
    const a = await api().post(`${V1}/auth/login`).send({ email: 'super_admin@test.dev', password: 'nope' }).expect(401);
    const b = await api().post(`${V1}/auth/login`).send({ email: 'ghost@test.dev', password: 'nope' }).expect(401);
    expect(a.body.message).toBe(b.body.message);
  });
  it('lets an expired session log out and clears the cookie', async () => {
    const res = await api().post(`${V1}/auth/logout`).set('Cookie', 'accessToken=expired').expect(200);
    expect(res.headers['set-cookie'][0]).toMatch(/accessToken=;.*Expires=Thu, 01 Jan 1970/);
  });
  it('rejects missing, forged and deactivated sessions', async () => {
    await api().get(`${V1}/admin/dashboard`).expect(401);
    await as('not-a-token').get('/dashboard').expect(401);
    const temp = await createAdmin('ADMIN', 'temp@test.dev');
    await as(temp.token).get('/dashboard').expect(200);
    await as(superAdmin.token).patch(`/admins/${temp.admin.id}`, { isActive: false }).expect(200);
    await as(temp.token).get('/dashboard').expect(401);
  });
});

describe('admin accounts', () => {
  it('is limited to super admins', async () => {
    await as(editor.token).get('/admins').expect(403);
    const list = await as(superAdmin.token).get('/admins').expect(200);
    expect(JSON.stringify(list.body)).not.toContain('passwordHash');
  });
  it('stops an admin from locking themselves out', async () => {
    const me = superAdmin.admin.id;
    await as(superAdmin.token).patch(`/admins/${me}`, { role: 'EDITOR' }).expect(400);
    await as(superAdmin.token).patch(`/admins/${me}`, { isActive: false }).expect(400);
    await as(superAdmin.token).delete(`/admins/${me}`).expect(400);
  });
  it('creates, rejects duplicates and deletes', async () => {
    const body = { name: 'New Person', email: 'new@test.dev', password: 'long-enough-1' };
    const made = await as(superAdmin.token).post('/admins', body).expect(201);
    expect(made.body.data.role).toBe('ADMIN');
    await as(superAdmin.token).post('/admins', body).expect(409);
    await as(superAdmin.token).delete(`/admins/${made.body.data.id}`).expect(200);
    await as(superAdmin.token).delete(`/admins/${made.body.data.id}`).expect(404);
  });
});
