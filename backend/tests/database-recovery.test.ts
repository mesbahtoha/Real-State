import net from 'node:net';
import { afterAll, beforeAll, expect, it } from 'vitest';
import type { PrismaClient } from '@prisma/client';
import { createClient, databaseUnavailable } from '../src/config/database';

/** Stands between Prisma and the database. After freeze() the open connections stay open but never answer. */
let frozen = 0;
let opened = 0;
const freeze = () => frozen++;
const proxy = net.createServer((client) => {
  opened++;
  const era = frozen;
  const { hostname, port } = new URL(process.env.DATABASE_URL!);
  const server = net.connect(Number(port || 5432), hostname);
  client.on('data', (d) => era === frozen && server.write(d));
  server.on('data', (d) => era === frozen && client.write(d));
  client.on('error', () => undefined).on('close', () => server.destroy());
  server.on('error', () => undefined).on('close', () => era === frozen && client.destroy());
});

let db: PrismaClient;
beforeAll(async () => {
  await new Promise<void>((done) => proxy.listen(0, '127.0.0.1', done));
  const url = new URL(process.env.DATABASE_URL!);
  url.host = `127.0.0.1:${(proxy.address() as net.AddressInfo).port}`;
  url.searchParams.set('socket_timeout', '1');
  url.searchParams.set('connection_limit', '4');
  db = createClient(url.toString());
});
afterAll(async () => {
  await db.$disconnect();
  proxy.close();
});

const readTogether = () => Promise.all([db.lead.count(), db.property.count(), db.admin.findFirst(), db.$queryRaw`SELECT 1`]);

it('reads survive connections that died silently', async () => {
  await readTogether();
  freeze();
  const start = Date.now();
  await readTogether();
  expect(Date.now() - start).toBeLessThan(4000);
  // The dead connections are gone, not waiting for the next request.
  const before = opened;
  const next = Date.now();
  await readTogether();
  expect(Date.now() - next).toBeLessThan(900);
  expect(opened - before).toBeLessThanOrEqual(4);
});

it('a write is not repeated, but the next one works', async () => {
  const data = { action: 'LOGIN' as const, description: 'recovery' };
  await db.activityLog.deleteMany({ where: { description: 'recovery' } });
  freeze();
  const error = await db.activityLog.create({ data }).then(() => undefined, (e: unknown) => e);
  expect(databaseUnavailable(error)).toBe(true);
  expect(await db.activityLog.count({ where: { description: 'recovery' } })).toBe(0);
  await db.activityLog.create({ data });
  expect(await db.activityLog.deleteMany({ where: { description: 'recovery' } })).toEqual({ count: 1 });
});

it('ordinary errors and transactions are left alone', async () => {
  const before = opened;
  const error = await db.lead.delete({ where: { id: 'missing' } }).then(() => undefined, (e: unknown) => e);
  expect(error).toMatchObject({ code: 'P2025' });
  expect(databaseUnavailable(error)).toBe(false);
  expect(await db.$transaction([db.lead.count({ where: { id: 'missing' } }), db.lead.deleteMany({ where: { id: 'missing' } })])).toEqual([0, { count: 0 }]);
  expect(opened - before).toBeLessThanOrEqual(4);
});
