import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { settingsService } from './settings.service';

export const getPublic = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Settings fetched', data: await settingsService.get() });
});
export const getContact = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Contact info fetched', data: await settingsService.contact() });
});
export const getSocialPublic = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Social links fetched', data: await settingsService.socialPublic() });
});
export const getAdmin = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Settings fetched', data: await settingsService.get() });
});
export const updateAdmin = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Settings updated', data: await settingsService.update(req.body, req.admin?.id) });
});
// social admin
export const listSocialAdmin = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Social links fetched', data: await settingsService.socialAdmin() });
});
export const createSocial = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { statusCode: 201, message: 'Social link created', data: await settingsService.createSocial(req.body, req.admin?.id) });
});
export const updateSocial = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Social link updated', data: await settingsService.updateSocial(req.params.id, req.body, req.admin?.id) });
});
export const deleteSocial = asyncHandler(async (req: Request, res: Response) => {
  await settingsService.deleteSocial(req.params.id, req.admin?.id);
  return success(res, { message: 'Social link deleted', data: null });
});
