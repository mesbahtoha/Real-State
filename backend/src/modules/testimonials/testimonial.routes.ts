import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import * as c from './testimonial.controller';
import { createTestimonialSchema, updateTestimonialSchema, idParam } from './testimonial.validation';

const publicRouter = Router();
publicRouter.get('/', c.listPublic);

const adminRouter = Router();
adminRouter.get('/', c.listAdmin);
adminRouter.post('/', validate({ body: createTestimonialSchema }), c.create);
adminRouter.patch('/:id', validate({ params: idParam, body: updateTestimonialSchema }), c.update);
adminRouter.delete('/:id', validate({ params: idParam }), c.remove);
adminRouter.patch('/:id/toggle', validate({ params: idParam }), c.toggle);

export { adminRouter };
export default publicRouter;
