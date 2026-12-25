import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { AppError } from '../../utils/AppError';
import { success, paginated } from '../../utils/response';
import { mediaService } from './media.service';
import { uploadBufferToCloudinary, deleteFromCloudinary, isCloudinaryConfigured } from '../../utils/cloudinary';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const r = await mediaService.list(req.query as any);
  return paginated(res, { message: 'Media fetched', data: r.rows, page: r.page, limit: r.limit, total: r.total });
});

export const upload = asyncHandler(async (req: Request, res: Response) => {
  const files = (req.files as Express.Multer.File[]) ?? [];
  if (!files.length) return success(res, { statusCode: 400, message: 'No files uploaded', data: [] });
  if (!isCloudinaryConfigured()) {
    return success(res, { statusCode: 400, message: 'Cloudinary is not configured. Set CLOUDINARY_* env vars.', data: [] });
  }
  const items: Array<{ name: string; url: string; publicId?: string; type: 'IMAGE' | 'VIDEO' | 'DOCUMENT'; size?: number; mimeType?: string }> = [];
  try {
    for (const f of files) {
      const isImage = f.mimetype.startsWith('image/');
      const r = await uploadBufferToCloudinary(f.buffer, { folder: 'real-estate/media' });
      items.push({
        name: f.originalname, url: r.url, publicId: r.publicId,
        type: isImage ? 'IMAGE' : 'DOCUMENT', size: f.size, mimeType: f.mimetype,
      });
    }
  } catch (err: any) {
    throw new AppError(502, `Media upload failed: ${err?.message ?? 'storage provider error'}. Check CLOUDINARY_* env vars.`);
  }
  const rows = await mediaService.createMany(items);
  return success(res, { statusCode: 201, message: 'Media uploaded', data: rows });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const row = await mediaService.remove(req.params.id);
  if (row.publicId) await deleteFromCloudinary(row.publicId);
  return success(res, { message: 'Media deleted', data: null });
});
