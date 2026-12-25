import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import * as c from './seo.controller';
import { updateSeoSchema, pageKeyParam } from './seo.validation';

const publicRouter = Router();
publicRouter.get('/:pageKey', validate({ params: pageKeyParam }), c.getByPage);

const adminRouter = Router();
adminRouter.get('/', c.listAdmin);
adminRouter.patch('/:pageKey', validate({ params: pageKeyParam, body: updateSeoSchema }), c.upsert);

export { adminRouter };
export default publicRouter;
