import express from 'express';
import request from 'supertest';
import { expect, it, vi } from 'vitest';
import { createApp } from '../src/app';
import { siteOrigins } from '../src/config/env';
import { prisma } from '../src/config/database';
import { deadline } from '../src/middlewares/deadline.middleware';
import { errorHandler } from '../src/middlewares/error.middleware';
import { asyncHandler } from '../src/utils/asyncHandler';

const ORIGIN = 'http://localhost:3000';
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

it('a site may be opened with or without www', () => {
  expect(siteOrigins('https://example.com/, http://localhost:3000')).toEqual(['https://example.com', 'https://www.example.com', 'http://localhost:3000']);
  expect(siteOrigins('https://www.example.com')).toEqual(['https://www.example.com', 'https://example.com']);
  expect(siteOrigins('http://127.0.0.1:3000')).toEqual(['http://127.0.0.1:3000']);
});

it('the site can read every kind of answer, and only the site', async () => {
  const app = createApp();
  const allowed = 'access-control-allow-origin';
  const preflight = await request(app).options('/api/v1/leads').set({ Origin: ORIGIN, 'Access-Control-Request-Method': 'POST' });
  expect([preflight.status, preflight.headers[allowed]]).toEqual([204, ORIGIN]);
  for (const [path, status] of [['/api/v1/locations/divisions', 200], ['/api/v1/admin/dashboard', 401], ['/api/v1/nothing', 404]] as const) {
    const res = await request(app).get(path).set('Origin', ORIGIN);
    expect([res.status, res.headers[allowed]]).toEqual([status, ORIGIN]);
  }
  expect((await request(app).get('/health').set('Origin', 'https://evil.example')).headers[allowed]).toBeUndefined();
});

it('an unreachable database becomes a readable 503', async () => {
  const { PrismaClientInitializationError } = (await import('@prisma/client')).Prisma;
  const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const down = vi.spyOn(prisma.division, 'findMany').mockRejectedValue(new PrismaClientInitializationError('no', '5'));
  const res = await request(createApp()).get('/api/v1/locations/divisions').set('Origin', ORIGIN);
  expect([res.status, res.body.success, res.headers['access-control-allow-origin']]).toEqual([503, false, ORIGIN]);
  down.mockRestore();
  log.mockRestore();
});

it('a stuck request is answered in time, once, and changes nothing afterwards', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const changed = vi.fn();
  const app = express();
  app.use(deadline(100, 400));
  app.get('/stuck', asyncHandler(() => new Promise(() => undefined)));
  app.get('/late', asyncHandler(async (_req, res) => { await wait(200); res.json({ late: true }); }));
  app.post('/slow-sign-in', (_req, _res, next) => void wait(200).then(() => next()), asyncHandler(async (_req, res) => { changed(); res.json({}); }));
  app.post('/upload', asyncHandler(async (_req, res) => { await wait(200); res.json({ ok: true }); }));
  app.use(errorHandler);
  for (const res of await Promise.all([request(app).get('/stuck'), request(app).get('/late')])) {
    expect([res.status, res.body.message]).toEqual([503, 'The server is busy. Try again in a moment.']);
  }
  expect((await request(app).post('/slow-sign-in')).body.message).toMatch(/may have been saved/);
  expect((await request(app).post('/upload').attach('image', Buffer.from('x'), 'x.png')).body).toEqual({ ok: true });
  await wait(250);
  expect(changed).not.toHaveBeenCalled();
  log.mockRestore();
});
