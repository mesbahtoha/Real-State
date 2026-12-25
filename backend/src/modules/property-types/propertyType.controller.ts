import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { propertyTypeService } from './propertyType.service';

export const listPublic = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Property types fetched', data: await propertyTypeService.listPublic() });
});
export const listAdmin = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Property types fetched', data: await propertyTypeService.listAdmin() });
});
export const create = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { statusCode: 201, message: 'Property type created', data: await propertyTypeService.create(req.body, req.admin?.id) });
});
export const update = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Property type updated', data: await propertyTypeService.update(req.params.id, req.body, req.admin?.id) });
});
export const remove = asyncHandler(async (req: Request, res: Response) => {
  await propertyTypeService.remove(req.params.id, req.admin?.id);
  return success(res, { message: 'Property type deleted', data: null });
});
