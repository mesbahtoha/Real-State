import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { locationService } from './location.service';

export const listByDivision = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Districts fetched', data: await locationService.districtsByDivision(req.params.divisionId) });
});
export const getBySlug = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'District fetched', data: await locationService.districtBySlug(req.params.slug) });
});
