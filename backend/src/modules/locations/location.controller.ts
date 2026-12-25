import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { locationService } from './location.service';

export const getDivisions = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Divisions fetched', data: await locationService.divisions() });
});
export const getTree = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Location tree fetched', data: await locationService.fullTree() });
});
export const getDistricts = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Districts fetched', data: await locationService.districtsByDivision(req.params.divisionId) });
});
export const getUpazilas = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Upazilas fetched', data: await locationService.upazilasByDistrict(req.params.districtId) });
});
export const getAreas = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Areas fetched', data: await locationService.areasByUpazila(req.params.upazilaId) });
});
export const getDistrictBySlug = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'District fetched', data: await locationService.districtBySlug(req.params.slug) });
});

// admin
export const createDivision = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { statusCode: 201, message: 'Division created', data: await locationService.createDivision(req.body.name, req.admin?.id) });
});
export const updateDivision = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Division updated', data: await locationService.updateDivision(req.params.id, req.body) });
});
export const deleteDivision = asyncHandler(async (req: Request, res: Response) => {
  await locationService.deleteDivision(req.params.id);
  return success(res, { message: 'Division deleted', data: null });
});

export const createDistrict = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { statusCode: 201, message: 'District created', data: await locationService.createDistrict(req.body, req.admin?.id) });
});
export const updateDistrict = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'District updated', data: await locationService.updateDistrict(req.params.id, req.body) });
});
export const deleteDistrict = asyncHandler(async (req: Request, res: Response) => {
  await locationService.deleteDistrict(req.params.id);
  return success(res, { message: 'District deleted', data: null });
});

export const createUpazila = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { statusCode: 201, message: 'Upazila created', data: await locationService.createUpazila(req.body) });
});
export const updateUpazila = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Upazila updated', data: await locationService.updateUpazila(req.params.id, req.body) });
});
export const deleteUpazila = asyncHandler(async (req: Request, res: Response) => {
  await locationService.deleteUpazila(req.params.id);
  return success(res, { message: 'Upazila deleted', data: null });
});

export const createArea = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { statusCode: 201, message: 'Area created', data: await locationService.createArea(req.body) });
});
export const updateArea = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Area updated', data: await locationService.updateArea(req.params.id, req.body) });
});
export const deleteArea = asyncHandler(async (req: Request, res: Response) => {
  await locationService.deleteArea(req.params.id);
  return success(res, { message: 'Area deleted', data: null });
});

export const divisionController = { getDivisions };
export const districtController = { getDistricts };
export const upazilaController = { getUpazilas };
export const areaController = { getAreas };
