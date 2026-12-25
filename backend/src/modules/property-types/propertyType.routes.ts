import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import * as c from './propertyType.controller';
import { createPropertyTypeSchema, updatePropertyTypeSchema } from './propertyType.validation';
import { idParam } from '../../utils/validation';

const publicRouter = Router();
publicRouter.get('/', c.listPublic);

const adminRouter = Router();
adminRouter.get('/', c.listAdmin);
adminRouter.post('/', validate({ body: createPropertyTypeSchema }), c.create);
adminRouter.patch('/:id', validate({ params: idParam, body: updatePropertyTypeSchema }), c.update);
adminRouter.delete('/:id', validate({ params: idParam }), c.remove);

export { adminRouter };
export default publicRouter;
