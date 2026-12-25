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

function uploadOne(file: Express.Multer.File, folder: string): Promise<StoredImage> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder, resource_type: 'image' }, (err, result) => {
        if (err || !result) return reject(err ?? new Error('Empty response from storage provider'));
        resolve({ url: result.secure_url, publicId: result.public_id });
      })
      .end(file.buffer);
  });
}

/** Uploads every file, or none: if one fails, the ones already stored are removed again. */
export async function uploadImages(files: Express.Multer.File[], folder: string): Promise<StoredImage[]> {
  if (!env.cloudinary.configured) {
    throw new AppError(503, 'Image storage is not configured. Set the CLOUDINARY_* environment variables.');
  }
  const results = await Promise.allSettled(files.map((f) => uploadOne(f, folder)));
  const stored = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
  const failed = results.find((r) => r.status === 'rejected');
  if (failed) {
    await Promise.all(stored.map((s) => deleteFromCloudinary(s.publicId)));
    const reason = (failed as PromiseRejectedResult).reason;
    throw new AppError(502, `Image upload failed: ${reason?.message ?? 'storage provider error'}`);
  }
  return stored;
}

export async function deleteFromCloudinary(publicId: string | null | undefined) {
  if (!env.cloudinary.configured || !publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    // The database row is already gone; an orphaned file is not worth failing the request.
    console.error('Cloudinary delete failed', err);
  }
}
