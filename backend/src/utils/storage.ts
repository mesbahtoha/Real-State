import crypto from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env';
import { AppError } from './AppError';

if (env.cloudinary.configured) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

export interface StoredImage {
  url: string;
  publicId: string;
}

/** Marks files kept in env.uploadDir, so a delete goes to the right place. */
const LOCAL = 'local:';

const SIGNATURES: Array<[extension: string, matches: (b: Buffer) => boolean]> = [
  ['jpg', (b) => b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))],
  ['png', (b) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))],
  ['webp', (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP'],
];

/** Saves next to the API. The name and extension come from us, never from the visitor's file. */
async function saveLocally(file: Express.Multer.File): Promise<StoredImage> {
  const extension = SIGNATURES.find(([, matches]) => matches(file.buffer))?.[0];
  if (!extension) throw AppError.badRequest('This file is not a readable JPEG, PNG or WebP image');
  const name = `${crypto.randomUUID()}.${extension}`;
  await mkdir(env.uploadDir, { recursive: true });
  await writeFile(path.join(env.uploadDir, name), file.buffer);
  return { url: `/uploads/${name}`, publicId: LOCAL + name };
}

function saveToCloudinary(file: Express.Multer.File, folder: string): Promise<StoredImage> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder, resource_type: 'image' }, (err, result) => {
        if (err || !result) return reject(err ?? new Error('Empty response from storage provider'));
        resolve({ url: result.secure_url, publicId: result.public_id });
      })
      .end(file.buffer);
  });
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
  if (!env.cloudinary.configured) {
    if (env.uploadDir) return saveAll(files, saveLocally);
    throw new AppError(503, 'Image storage is not configured. Set the CLOUDINARY_* environment variables.');
  }
  try {
    return await saveAll(files, (f) => saveToCloudinary(f, folder));
  } catch (err: any) {
    // Cloudinary answers 401 when the cloud name, key and secret do not belong together.
    const refused = err?.http_code === 401;
    if (refused && !env.isProduction && env.uploadDir) {
      console.warn(`Cloudinary refused the sign-in (${err.message}). Check CLOUDINARY_CLOUD_NAME. Saving to ${env.uploadDir} instead.`);
      return saveAll(files, saveLocally);
    }
    const reason = refused ? 'Cloudinary refused the sign-in. Check CLOUDINARY_CLOUD_NAME, the API key and the secret.' : err?.message ?? 'storage provider error';
    throw new AppError(502, `Image upload failed: ${reason}`);
  }
}

export async function deleteImageFile(publicId: string | null | undefined) {
  if (!publicId) return;
  try {
    if (publicId.startsWith(LOCAL)) await unlink(path.join(env.uploadDir, path.basename(publicId.slice(LOCAL.length))));
    else if (env.cloudinary.configured) await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    // The database row is already gone; an orphaned file is not worth failing the request.
    console.error('Deleting an image file failed', err);
  }
}
