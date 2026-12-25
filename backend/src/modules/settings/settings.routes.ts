import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import * as c from './settings.controller';
import { updateSettingsSchema, createSocialSchema, updateSocialSchema } from './settings.validation';
import { idParam } from '../../utils/validation';

const publicRouter = Router();
publicRouter.get('/', c.getPublic);
publicRouter.get('/contact', c.getContact);
publicRouter.get('/social', c.getSocialPublic);

const adminRouter = Router();
adminRouter.get('/', c.getAdmin);
adminRouter.patch('/', validate({ body: updateSettingsSchema }), c.updateAdmin);

const socialPublicRouter = Router();
socialPublicRouter.get('/', c.getSocialPublic);

const socialAdminRouter = Router();
socialAdminRouter.get('/', c.listSocialAdmin);
socialAdminRouter.post('/', validate({ body: createSocialSchema }), c.createSocial);
socialAdminRouter.patch('/:id', validate({ params: idParam, body: updateSocialSchema }), c.updateSocial);
socialAdminRouter.delete('/:id', validate({ params: idParam }), c.deleteSocial);

export { adminRouter, socialPublicRouter, socialAdminRouter };
export default publicRouter;
