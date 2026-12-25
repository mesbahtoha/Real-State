import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import { viewLimiter } from '../../middlewares/rateLimit.middleware';
import { uploadImage } from '../../middlewares/upload.middleware';
import * as c from './property.controller';
import {
  createPropertySchema, updatePropertySchema, propertyIdParam, propertySlugParam,
  publicPropertyQuerySchema, adminPropertyQuerySchema, statusSchema,
  reorderImagesSchema, updateImageSchema,
} from './property.validation';

const publicRouter = Router();
publicRouter.get('/', validate({ query: publicPropertyQuerySchema }), c.listPublic);
publicRouter.get('/featured', c.featured);
publicRouter.get('/latest', c.latest);
publicRouter.get('/:slug/similar', validate({ params: propertySlugParam }), c.similar);
publicRouter.get('/:slug', validate({ params: propertySlugParam }), c.getBySlug);
publicRouter.post('/:propertyId/view', viewLimiter, c.recordView);

const adminRouter = Router();
adminRouter.get('/', validate({ query: adminPropertyQuerySchema }), c.listAdmin);
adminRouter.post('/', validate({ body: createPropertySchema }), c.create);
adminRouter.get('/:id', validate({ params: propertyIdParam }), c.getAdminById);
adminRouter.patch('/:id', validate({ params: propertyIdParam, body: updatePropertySchema }), c.update);
adminRouter.delete('/:id', validate({ params: propertyIdParam }), c.remove);
adminRouter.patch('/:id/publish', validate({ params: propertyIdParam }), c.publish);
adminRouter.patch('/:id/archive', validate({ params: propertyIdParam }), c.archive);
adminRouter.patch('/:id/status', validate({ params: propertyIdParam, body: statusSchema }), c.setStatus);

// images
adminRouter.post('/:propertyId/images', uploadImage.array('images', 10), c.uploadImages);
adminRouter.patch('/:propertyId/images/reorder', validate({ body: reorderImagesSchema }), c.reorderImages);
adminRouter.patch('/:propertyId/images/:imageId', validate({ body: updateImageSchema }), c.updateImage);
adminRouter.delete('/:propertyId/images/:imageId', c.deleteImage);

export { adminRouter };
export default publicRouter;
