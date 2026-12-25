import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { locationService } from './location.service';

export const listByUpazila = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Areas fetched', data: await locationService.areasByUpazila(req.params.upazilaId) });
});
