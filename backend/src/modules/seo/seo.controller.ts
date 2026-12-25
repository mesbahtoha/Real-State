import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { seoService } from './seo.service';

export const getByPage = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'SEO fetched', data: await seoService.getByPage(req.params.pageKey) });
});
export const listAdmin = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'SEO settings fetched', data: await seoService.listAdmin() });
});
export const upsert = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'SEO updated', data: await seoService.upsert(req.params.pageKey, req.body, req.admin?.id) });
});
