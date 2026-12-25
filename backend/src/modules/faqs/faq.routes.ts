import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import * as c from './faq.controller';
import { createFaqSchema, updateFaqSchema, idParam } from './faq.validation';

const publicRouter = Router();
publicRouter.get('/', c.listPublic);

const adminRouter = Router();
adminRouter.get('/', c.listAdmin);
adminRouter.post('/', validate({ body: createFaqSchema }), c.create);
adminRouter.patch('/:id', validate({ params: idParam, body: updateFaqSchema }), c.update);
adminRouter.delete('/:id', validate({ params: idParam }), c.remove);
adminRouter.patch('/:id/toggle', validate({ params: idParam }), c.toggle);

export { adminRouter };
export default publicRouter;
