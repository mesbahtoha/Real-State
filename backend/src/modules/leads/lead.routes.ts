import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import { leadLimiter } from '../../middlewares/rateLimit.middleware';
import * as c from './lead.controller';
import { createLeadSchema, whatsappClickSchema, leadStatusSchema, leadQuerySchema } from './lead.validation';
import { idParam } from '../../utils/validation';

const publicRouter = Router();
publicRouter.post('/', leadLimiter, validate({ body: createLeadSchema }), c.create);
publicRouter.post('/whatsapp-click', leadLimiter, validate({ body: whatsappClickSchema }), c.whatsappClick);

const adminRouter = Router();
adminRouter.get('/', validate({ query: leadQuerySchema }), c.listAdmin);
adminRouter.get('/:id', validate({ params: idParam }), c.getById);
adminRouter.patch('/:id/status', validate({ params: idParam, body: leadStatusSchema }), c.setStatus);
adminRouter.delete('/:id', validate({ params: idParam }), c.remove);

export { adminRouter };
export default publicRouter;
