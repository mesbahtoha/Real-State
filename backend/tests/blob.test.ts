import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const blob = vi.hoisted(() => {
  // Read once when the API is loaded, so it is set before the imports below run.
  process.env.BLOB_READ_WRITE_TOKEN = 'vercel_blob_rw_test_secret';
  return { put: vi.fn(), del: vi.fn() };
});
vi.mock('@vercel/blob', async (original) => ({ ...(await original<typeof import('@vercel/blob')>()), ...blob }));

import { BlobAccessError } from '@vercel/blob';
import { as, createAdmin, createTaxonomy, prisma, resetDb } from './helpers';

const HOST = 'https://store.public.blob.vercel-storage.com';
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
let admin: ReturnType<typeof as>;
let propertyId: string;

beforeAll(async () => {
  await resetDb();
  admin = as((await createAdmin()).token);
  const tax = await createTaxonomy();
  const made = await admin.post('/properties', {
    title: 'Blob flat', categoryId: tax.category.id, propertyTypeId: tax.type.id, purpose: 'SALE', status: 'PUBLISHED',
  });
  propertyId = made.body.data.id;
});
beforeEach(() => {
  blob.put.mockReset().mockImplementation(async (pathname: string) => ({ url: `${HOST}/${pathname}`, pathname }));
  blob.del.mockReset().mockResolvedValue(undefined);
});
afterAll(() => prisma.$disconnect());

const upload = (name = 'a.png') => admin.post('/media/upload').attach('files', png, { filename: name, contentType: 'image/png' });

describe('photos in Vercel Blob', () => {
  it('are stored under a safe name, returned with the blob address and deleted with the photo', async () => {
    const res = await admin.post(`/properties/${propertyId}/images`)
      .attach('images', png, { filename: '../../My Flat (1).html', contentType: 'image/jpeg' }).expect(201);
    const [image] = res.body.data;
    const [pathname, , options] = blob.put.mock.calls[0];
    expect(pathname).toMatch(/^real-estate\/properties\/\d+-my-flat-1\.png$/);
    expect(options).toMatchObject({ access: 'public', addRandomSuffix: true, contentType: 'image/png' });
    expect(image).toMatchObject({ url: `${HOST}/${pathname}`, publicId: `${HOST}/${pathname}`, isPrimary: true });

    await admin.delete(`/properties/${propertyId}/images/${image.id}`).expect(200);
    expect(blob.del).toHaveBeenCalledExactlyOnceWith(image.url, expect.anything());
  });
  it('get a plain name when the original has no Latin letters', async () => {
    await upload('ছবি.png').expect(201);
    expect(blob.put.mock.calls[0][0]).toMatch(/^real-estate\/media\/\d+-[a-z0-9-]+\.png$/);
  });
  it('from Cloudinary, or without an id, are still deleted without asking Vercel Blob', async () => {
    for (const publicId of ['real-estate/media/abc123', 'https://res.cloudinary.com/x/a.jpg', null]) {
      const row = await prisma.media.create({ data: { name: 'old', url: 'https://res.cloudinary.com/x/a.jpg', type: 'IMAGE', publicId } });
      await admin.delete(`/media/${row.id}`).expect(200);
      expect(await prisma.media.count({ where: { id: row.id } })).toBe(0);
    }
    expect(blob.del).not.toHaveBeenCalled();
  });
  it('are deleted from the database even when Vercel Blob fails', async () => {
    const [row] = (await upload().expect(201)).body.data;
    blob.del.mockRejectedValue(new Error('down'));
    await admin.delete(`/media/${row.id}`).expect(200);
  });
  it('are refused when the content is not an image', async () => {
    const res = await admin.post('/media/upload').attach('files', Buffer.from('<script>'), { filename: 'a.png', contentType: 'image/png' }).expect(400);
    expect(res.body.message).toMatch(/not a readable/);
    expect(blob.put).not.toHaveBeenCalled();
  });
  it('explain a refused token, and keep none of the files when one fails', async () => {
    blob.put.mockResolvedValueOnce({ url: `${HOST}/first.png` }).mockRejectedValueOnce(new BlobAccessError());
    const res = await admin.post('/media/upload')
      .attach('files', png, { filename: 'a.png', contentType: 'image/png' })
      .attach('files', png, { filename: 'b.png', contentType: 'image/png' }).expect(502);
    expect(res.body).toEqual({ success: false, message: expect.stringMatching(/Vercel Blob refused the token.*BLOB_READ_WRITE_TOKEN/) });
    expect(blob.del).toHaveBeenCalledExactlyOnceWith(`${HOST}/first.png`, expect.anything());
  });
});
