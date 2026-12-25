import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { AppError } from '../../utils/AppError';
import { success, paginated } from '../../utils/response';
import { propertyService } from './property.service';
import { uploadImages as storeImages } from '../../utils/cloudinary';
import { listLimitQuery } from './property.validation';

// public
export const listPublic = asyncHandler(async (req: Request, res: Response) => {
  const r = await propertyService.listPublic(req.query as any);
  return paginated(res, { message: 'Properties fetched', data: r.rows, page: r.page, limit: r.limit, total: r.total });
});
export const getBySlug = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Property fetched', data: await propertyService.getPublicBySlug(req.params.slug) });
});
export const featured = asyncHandler(async (req: Request, res: Response) => {
  const { limit } = listLimitQuery.parse(req.query);
  return success(res, { message: 'Featured properties fetched', data: await propertyService.featured(limit) });
});
export const latest = asyncHandler(async (req: Request, res: Response) => {
  const { limit } = listLimitQuery.parse(req.query);
  return success(res, { message: 'Latest properties fetched', data: await propertyService.latest(limit) });
});
export const similar = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Similar properties fetched', data: await propertyService.similar(req.params.slug) });
});
export const recordView = asyncHandler(async (req: Request, res: Response) => {
  const result = await propertyService.recordView(req.params.propertyId, {
    ip: req.ip, userAgent: req.headers['user-agent'], referrer: req.headers.referer,
  });
  return success(res, { message: 'View recorded', data: result });
});

// admin
export const listAdmin = asyncHandler(async (req: Request, res: Response) => {
  const r = await propertyService.listAdmin(req.query as any);
  return paginated(res, { message: 'Properties fetched', data: r.rows, page: r.page, limit: r.limit, total: r.total });
});
export const getAdminById = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Property fetched', data: await propertyService.getAdminById(req.params.id) });
});
export const create = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { statusCode: 201, message: 'Property created', data: await propertyService.create(req.body, req.admin?.id) });
});
export const update = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Property updated', data: await propertyService.update(req.params.id, req.body, req.admin?.id) });
});
export const remove = asyncHandler(async (req: Request, res: Response) => {
  await propertyService.remove(req.params.id, req.admin?.id);
  return success(res, { message: 'Property deleted', data: null });
});
export const setStatus = asyncHandler(async (req: Request, res: Response) => {
  const data = await propertyService.setStatus(req.params.id, req.body.status, req.admin?.id, { ip: req.ip, ua: req.headers['user-agent'] });
  return success(res, { message: `Property ${req.body.status.toLowerCase()}`, data });
});
export const publish = asyncHandler(async (req: Request, res: Response) => {
  const data = await propertyService.setStatus(req.params.id, 'PUBLISHED', req.admin?.id);
  return success(res, { message: 'Property published', data });
});
export const archive = asyncHandler(async (req: Request, res: Response) => {
  const data = await propertyService.setStatus(req.params.id, 'ARCHIVED', req.admin?.id);
  return success(res, { message: 'Property archived', data });
});

// admin images (multipart)
export const uploadImages = asyncHandler(async (req: Request, res: Response) => {
  const files = (req.files as Express.Multer.File[]) ?? [];
  if (!files.length) throw AppError.badRequest('Choose at least one image to upload');
  // Fail before storing anything if the listing does not exist.
  await propertyService.getAdminById(req.params.propertyId);
  const altText = typeof req.body?.altText === 'string' ? req.body.altText.slice(0, 300) : undefined;
  const stored = await storeImages(files, 'real-estate/properties');
  const images = await propertyService.addImages(
    req.params.propertyId,
    stored.map((s) => ({ ...s, altText })),
    req.admin?.id
  );
  return success(res, { statusCode: 201, message: 'Images uploaded', data: images });
});

export const updateImage = asyncHandler(async (req: Request, res: Response) => {
  return success(res, {
    message: 'Image updated',
    data: await propertyService.updateImage(req.params.propertyId, req.params.imageId, req.body),
  });
});

export const deleteImage = asyncHandler(async (req: Request, res: Response) => {
  await propertyService.deleteImage(req.params.propertyId, req.params.imageId);
  return success(res, { message: 'Image deleted', data: null });
});

export const reorderImages = asyncHandler(async (req: Request, res: Response) => {
  return success(res, {
    message: 'Images reordered',
    data: await propertyService.reorderImages(req.params.propertyId, req.body.orders),
  });
});
