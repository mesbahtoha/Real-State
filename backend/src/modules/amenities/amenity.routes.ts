import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import * as c from './amenity.controller';
import { createAmenitySchema, updateAmenitySchema } from './amenity.validation';
import { idParam } from '../../utils/validation';

const publicRouter = Router();
publicRouter.get('/', c.listPublic);

const adminRouter = Router();
adminRouter.get('/', c.listAdmin);
adminRouter.post('/', validate({ body: createAmenitySchema }), c.create);
adminRouter.patch('/:id', validate({ params: idParam, body: updateAmenitySchema }), c.update);
adminRouter.delete('/:id', validate({ params: idParam }), c.remove);

export { adminRouter };
export default publicRouter;
