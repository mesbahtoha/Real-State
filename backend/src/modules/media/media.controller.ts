import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { AppError } from '../../utils/AppError';
import { success, paginated } from '../../utils/response';
import { mediaService } from './media.service';
import { deleteFromCloudinary, uploadImages } from '../../utils/cloudinary';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const r = await mediaService.list(req.query as any);
  return paginated(res, { message: 'Media fetched', data: r.rows, page: r.page, limit: r.limit, total: r.total });
});

export const upload = asyncHandler(async (req: Request, res: Response) => {
  const files = (req.files as Express.Multer.File[]) ?? [];
  if (!files.length) throw AppError.badRequest('Choose at least one image to upload');
  const stored = await uploadImages(files, 'real-estate/media');
  const rows = await mediaService.createMany(
    stored.map((s, i) => ({
      ...s,
      name: files[i].originalname,
      type: 'IMAGE' as const,
      size: files[i].size,
      mimeType: files[i].mimetype,
    })),
    req.admin?.id
  );
  return success(res, { statusCode: 201, message: 'Media uploaded', data: rows });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const row = await mediaService.remove(req.params.id, req.admin?.id);
  await deleteFromCloudinary(row.publicId);
  return success(res, { message: 'Media deleted', data: null });
});
