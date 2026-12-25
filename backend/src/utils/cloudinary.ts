import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env';

if (env.cloudinary.configured) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

export function isCloudinaryConfigured() {
  return env.cloudinary.configured;
}

export async function uploadBufferToCloudinary(
  buffer: Buffer,
  opts: { folder?: string; publicId?: string; resourceType?: 'image' | 'video' | 'raw' } = {}
): Promise<{ url: string; publicId: string }> {
  if (!env.cloudinary.configured) {
    throw new Error('Cloudinary is not configured');
  }
  const base64 = `data:image/jpeg;base64,${buffer.toString('base64')}`;
  const result = await cloudinary.uploader.upload(base64, {
    folder: opts.folder ?? 'real-estate',
    public_id: opts.publicId,
    resource_type: opts.resourceType ?? 'image',
  });
  return { url: result.secure_url as string, publicId: result.public_id as string };
}

export async function deleteFromCloudinary(publicId: string) {
  if (!env.cloudinary.configured || !publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch {
    // ignore
  }
}
