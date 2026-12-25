import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import { leadLimiter } from '../../middlewares/rateLimit.middleware';
import * as c from './visit.controller';
import { createVisitSchema, visitStatusSchema, visitQuerySchema } from './visit.validation';
import { idParam } from '../../utils/validation';

const publicRouter = Router();
publicRouter.post('/', leadLimiter, validate({ body: createVisitSchema }), c.create);

const adminRouter = Router();
adminRouter.get('/', validate({ query: visitQuerySchema }), c.listAdmin);
adminRouter.get('/:id', validate({ params: idParam }), c.getById);
adminRouter.patch('/:id/status', validate({ params: idParam, body: visitStatusSchema }), c.setStatus);
adminRouter.delete('/:id', validate({ params: idParam }), c.remove);

export { adminRouter };
export default publicRouter;
