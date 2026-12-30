import crypto from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { BlobAccessError, BlobStoreNotFoundError, del, put } from '@vercel/blob';
import { env } from '../config/env';
import { AppError } from './AppError';

export interface StoredImage {
  url: string;
  /** What deleteImageFile needs to find the file again: the blob's address, or `local:<name>`. */
  publicId: string;
}

/** Marks files kept in env.uploadDir, so a delete goes to the right place. */
const LOCAL = 'local:';
const BLOB_HOST = '.public.blob.vercel-storage.com';
/** The SDK retries for longer than a Vercel function may run (30 s). An upload and its clean-up both have to fit. */
const BLOB_TIMEOUT_MS = 12_000;

const SIGNATURES: Array<[extension: string, contentType: string, matches: (b: Buffer) => boolean]> = [
  ['jpg', 'image/jpeg', (b) => b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))],
  ['png', 'image/png', (b) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))],
  ['webp', 'image/webp', (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP'],
];

/** The format comes from the content, never from the name or type the visitor's browser sent. */
function detectFormat(file: Express.Multer.File) {
  const found = SIGNATURES.find(([, , matches]) => matches(file.buffer));
  if (!found) throw AppError.badRequest('This file is not a readable JPEG, PNG or WebP image');
  return { extension: found[0], contentType: found[1] };
}

/** Saves next to the API. The name and extension come from us, never from the visitor's file. */
async function saveLocally(file: Express.Multer.File): Promise<StoredImage> {
  const { extension } = detectFormat(file);
  const name = `${crypto.randomUUID()}.${extension}`;
  await mkdir(env.uploadDir, { recursive: true });
  await writeFile(path.join(env.uploadDir, name), file.buffer);
  return { url: `/uploads/${name}`, publicId: LOCAL + name };
}

/** "../My Flat (1).JPG" becomes "my-flat-1". Names without Latin letters or digits become "photo". */
function safeName(originalName: string): string {
  const base = path.parse(originalName).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60);
  return base.replace(/^-+|-+$/g, '') || 'photo';
}

async function saveToBlob(file: Express.Multer.File, folder: string): Promise<StoredImage> {
  const { extension, contentType } = detectFormat(file);
  const blob = await put(`${folder}/${Date.now()}-${safeName(file.originalname)}.${extension}`, file.buffer, {
    access: 'public',
    addRandomSuffix: true,
    contentType,
    token: env.blobToken,
    abortSignal: AbortSignal.timeout(BLOB_TIMEOUT_MS),
  });
  return { url: blob.url, publicId: blob.url };
}

function isBlobUrl(value: string): boolean {
  return URL.canParse(value) && new URL(value).hostname.endsWith(BLOB_HOST);
}

async function saveAll(files: Express.Multer.File[], save: (f: Express.Multer.File) => Promise<StoredImage>): Promise<StoredImage[]> {
  const results = await Promise.allSettled(files.map(save));
  const failed = results.find((r) => r.status === 'rejected');
  if (!failed) return results.map((r) => (r as PromiseFulfilledResult<StoredImage>).value);
  await Promise.all(results.map((r) => r.status === 'fulfilled' && deleteImageFile(r.value.publicId)));
  throw (failed as PromiseRejectedResult).reason;
}

/** Uploads every file, or none: if one fails, the ones already stored are removed again. */
export async function uploadImages(files: Express.Multer.File[], folder: string): Promise<StoredImage[]> {
  if (!env.blobToken) {
    if (env.uploadDir) return saveAll(files, saveLocally);
    throw new AppError(503, 'Image storage is not configured. Connect a Vercel Blob store to the API project so that BLOB_READ_WRITE_TOKEN is set, then redeploy.');
  }
  try {
    return await saveAll(files, (f) => saveToBlob(f, folder));
  } catch (err: any) {
    if (err instanceof AppError) throw err;
    const refused = err instanceof BlobAccessError || err instanceof BlobStoreNotFoundError;
    if (refused && !env.isProduction && env.uploadDir) {
      console.warn(`Vercel Blob refused the token (${err.message}). Check BLOB_READ_WRITE_TOKEN. Saving to ${env.uploadDir} instead.`);
      return saveAll(files, saveLocally);
    }
    console.error('Vercel Blob upload failed', err);
    const reason = refused
      ? 'Vercel Blob refused the token. Check that BLOB_READ_WRITE_TOKEN belongs to an existing public Blob store.'
      : err?.message ?? 'storage provider error';
    throw new AppError(502, `Image upload failed: ${reason}`);
  }
}

export async function deleteImageFile(publicId: string | null | undefined) {
  if (!publicId) return;
  try {
    if (publicId.startsWith(LOCAL)) await unlink(path.join(env.uploadDir, path.basename(publicId.slice(LOCAL.length))));
    // Anything else is a photo from before Vercel Blob (a Cloudinary id): only its database row is removed.
    else if (env.blobToken && isBlobUrl(publicId)) {
      await del(publicId, { token: env.blobToken, abortSignal: AbortSignal.timeout(BLOB_TIMEOUT_MS) });
    }
  } catch (err) {
    // The database row is already gone; an orphaned file is not worth failing the request.
    console.error('Deleting an image file failed', err);
  }
}
