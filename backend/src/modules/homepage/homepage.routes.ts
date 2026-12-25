import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import * as c from './homepage.controller';
import { updateSectionSchema, sectionKeyParam } from './homepage.validation';

const publicRouter = Router();
publicRouter.get('/', c.getPublic);

const adminRouter = Router();
adminRouter.get('/', c.listAdmin);
adminRouter.patch('/sections/:sectionKey', validate({ params: sectionKeyParam, body: updateSectionSchema }), c.updateSection);

export { adminRouter };
export default publicRouter;
