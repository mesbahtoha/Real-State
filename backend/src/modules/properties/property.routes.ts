import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import { viewLimiter } from '../../middlewares/rateLimit.middleware';
import { uploadImage } from '../../middlewares/upload.middleware';
import * as c from './property.controller';
import {
  createPropertySchema, updatePropertySchema, propertyIdParam, propertyImageParam, propertySlugParam,
  publicPropertyQuerySchema, adminPropertyQuerySchema, statusSchema,
  reorderImagesSchema, updateImageSchema,
} from './property.validation';
import { idParam } from '../../utils/validation';

const publicRouter = Router();
publicRouter.get('/', validate({ query: publicPropertyQuerySchema }), c.listPublic);
publicRouter.get('/featured', c.featured);
publicRouter.get('/latest', c.latest);
publicRouter.get('/:slug/similar', validate({ params: propertySlugParam }), c.similar);
publicRouter.get('/:slug', validate({ params: propertySlugParam }), c.getBySlug);
publicRouter.post('/:propertyId/view', viewLimiter, validate({ params: propertyIdParam }), c.recordView);

const adminRouter = Router();
adminRouter.get('/', validate({ query: adminPropertyQuerySchema }), c.listAdmin);
adminRouter.post('/', validate({ body: createPropertySchema }), c.create);
adminRouter.get('/:id', validate({ params: idParam }), c.getAdminById);
adminRouter.patch('/:id', validate({ params: idParam, body: updatePropertySchema }), c.update);
adminRouter.delete('/:id', validate({ params: idParam }), c.remove);
adminRouter.patch('/:id/publish', validate({ params: idParam }), c.publish);
adminRouter.patch('/:id/archive', validate({ params: idParam }), c.archive);
adminRouter.patch('/:id/status', validate({ params: idParam, body: statusSchema }), c.setStatus);

// images
adminRouter.post('/:propertyId/images', validate({ params: propertyIdParam }), uploadImage.array('images', 10), c.uploadImages);
adminRouter.patch('/:propertyId/images/reorder', validate({ params: propertyIdParam, body: reorderImagesSchema }), c.reorderImages);
adminRouter.patch('/:propertyId/images/:imageId', validate({ params: propertyImageParam, body: updateImageSchema }), c.updateImage);
adminRouter.delete('/:propertyId/images/:imageId', validate({ params: propertyImageParam }), c.deleteImage);

export { adminRouter };
export default publicRouter;
