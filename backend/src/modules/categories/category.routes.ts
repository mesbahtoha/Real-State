import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import * as c from './category.controller';
import { createCategorySchema, updateCategorySchema, categoryIdParam, categorySlugParam, categoryQuerySchema } from './category.validation';

const publicRouter = Router();
publicRouter.get('/', c.listPublic);
publicRouter.get('/:slug/properties', validate({ params: categorySlugParam }), c.propertiesBySlug);
publicRouter.get('/:slug', validate({ params: categorySlugParam }), c.getBySlug);

const adminRouter = Router();
adminRouter.get('/', validate({ query: categoryQuerySchema }), c.listAdmin);
adminRouter.post('/', validate({ body: createCategorySchema }), c.create);
adminRouter.patch('/:id', validate({ params: categoryIdParam, body: updateCategorySchema }), c.update);
adminRouter.delete('/:id', validate({ params: categoryIdParam }), c.remove);
adminRouter.patch('/:id/toggle', validate({ params: categoryIdParam }), c.toggle);

export { adminRouter };
export default publicRouter;
