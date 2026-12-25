import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import * as c from './location.controller';
import {
  createDivisionSchema, updateDivisionSchema, createDistrictSchema, updateDistrictSchema,
  createUpazilaSchema, updateUpazilaSchema, createAreaSchema, updateAreaSchema,
  divisionIdParam, districtIdParam, upazilaIdParam, slugParam,
} from './location.validation';
import { idParam } from '../../utils/validation';

const publicRouter = Router();
publicRouter.get('/divisions', c.getDivisions);
publicRouter.get('/tree', c.getTree);
publicRouter.get('/divisions/:divisionId/districts', validate({ params: divisionIdParam }), c.getDistricts);
publicRouter.get('/districts/:districtId/upazilas', validate({ params: districtIdParam }), c.getUpazilas);
publicRouter.get('/upazilas/:upazilaId/areas', validate({ params: upazilaIdParam }), c.getAreas);
publicRouter.get('/districts/:slug', validate({ params: slugParam }), c.getDistrictBySlug);

const adminRouter = Router();
adminRouter.post('/divisions', validate({ body: createDivisionSchema }), c.createDivision);
adminRouter.patch('/divisions/:id', validate({ params: idParam, body: updateDivisionSchema }), c.updateDivision);
adminRouter.delete('/divisions/:id', validate({ params: idParam }), c.deleteDivision);

adminRouter.post('/districts', validate({ body: createDistrictSchema }), c.createDistrict);
adminRouter.patch('/districts/:id', validate({ params: idParam, body: updateDistrictSchema }), c.updateDistrict);
adminRouter.delete('/districts/:id', validate({ params: idParam }), c.deleteDistrict);

adminRouter.post('/upazilas', validate({ body: createUpazilaSchema }), c.createUpazila);
adminRouter.patch('/upazilas/:id', validate({ params: idParam, body: updateUpazilaSchema }), c.updateUpazila);
adminRouter.delete('/upazilas/:id', validate({ params: idParam }), c.deleteUpazila);

adminRouter.post('/areas', validate({ body: createAreaSchema }), c.createArea);
adminRouter.patch('/areas/:id', validate({ params: idParam, body: updateAreaSchema }), c.updateArea);
adminRouter.delete('/areas/:id', validate({ params: idParam }), c.deleteArea);

export { adminRouter };
export default publicRouter;
