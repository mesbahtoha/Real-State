import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { homepageService } from './homepage.service';

export const getPublic = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Homepage fetched', data: await homepageService.listPublic() });
});
export const listAdmin = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Homepage sections fetched', data: await homepageService.listAdmin() });
});
export const updateSection = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Section updated', data: await homepageService.updateSection(req.params.sectionKey, req.body, req.admin?.id) });
});
