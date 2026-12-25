import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { amenityService } from './amenity.service';

export const listPublic = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Amenities fetched', data: await amenityService.listPublic() });
});
export const listAdmin = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Amenities fetched', data: await amenityService.listAdmin() });
});
export const create = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { statusCode: 201, message: 'Amenity created', data: await amenityService.create(req.body, req.admin?.id) });
});
export const update = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Amenity updated', data: await amenityService.update(req.params.id, req.body, req.admin?.id) });
});
export const remove = asyncHandler(async (req: Request, res: Response) => {
  await amenityService.remove(req.params.id, req.admin?.id);
  return success(res, { message: 'Amenity deleted', data: null });
});
