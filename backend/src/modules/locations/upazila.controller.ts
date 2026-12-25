import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { locationService } from './location.service';

export const listByDistrict = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Upazilas fetched', data: await locationService.upazilasByDistrict(req.params.districtId) });
});
