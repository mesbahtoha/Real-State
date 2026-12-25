import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/database';
import { hashPassword } from '../src/utils/password';
import type { AdminRole } from '@prisma/client';

export const app = createApp();
export const api = () => request(app);
export const V1 = '/api/v1';
export const PASSWORD = 'Correct-Horse-9';
export { prisma };

export async function resetDb() {
  const tables = await prisma.$queryRaw<Array<{ tablename: string }>>`
    SELECT tablename FROM pg_tables WHERE schemaname = current_schema() AND tablename <> '_prisma_migrations'`;
  await prisma.$executeRawUnsafe(
    `TRUNCATE ${tables.map((t) => `"${t.tablename}"`).join(', ')} RESTART IDENTITY CASCADE`
  );
}

export async function createAdmin(role: AdminRole = 'SUPER_ADMIN', email = `${role.toLowerCase()}@test.dev`) {
  const admin = await prisma.admin.create({
    data: { name: role, email, role, passwordHash: await hashPassword(PASSWORD) },
  });
  const res = await api().post(`${V1}/auth/login`).send({ email, password: PASSWORD });
  return { admin, token: res.body.data.accessToken as string };
}

/** Request helper that sends the admin token on every call. */
export function as(token: string) {
  const auth = { Authorization: `Bearer ${token}` };
  return {
    get: (p: string) => api().get(`${V1}/admin${p}`).set(auth),
    post: (p: string, body?: object) => api().post(`${V1}/admin${p}`).set(auth).send(body),
    patch: (p: string, body?: object) => api().patch(`${V1}/admin${p}`).set(auth).send(body),
    delete: (p: string) => api().delete(`${V1}/admin${p}`).set(auth),
  };
}

export async function createTaxonomy() {
  const [category, type, amenity] = await Promise.all([
    prisma.category.create({ data: { name: 'Residential', slug: 'residential' } }),
    prisma.propertyType.create({ data: { name: 'Apartment', slug: 'apartment' } }),
    prisma.amenity.create({ data: { name: 'Lift', slug: 'lift' } }),
  ]);
  const division = await prisma.division.create({ data: { name: 'Dhaka', slug: 'dhaka' } });
  const district = await prisma.district.create({ data: { name: 'Dhaka', slug: 'dhaka', divisionId: division.id } });
  const upazila = await prisma.upazila.create({ data: { name: 'Gulshan', slug: 'gulshan', districtId: district.id } });
  const area = await prisma.area.create({ data: { name: 'Banani', slug: 'banani', upazilaId: upazila.id } });
  return { category, type, amenity, division, district, upazila, area };
}
