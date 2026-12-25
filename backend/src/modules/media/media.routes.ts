import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import { uploadMedia } from '../../middlewares/upload.middleware';
import * as c from './media.controller';
import { mediaQuerySchema } from './media.validation';
import { idParam } from '../../utils/validation';

const adminRouter = Router();
adminRouter.get('/', validate({ query: mediaQuerySchema }), c.list);
adminRouter.post('/upload', uploadMedia.array('files', 5), c.upload);
adminRouter.delete('/:id', validate({ params: idParam }), c.remove);

export { adminRouter };
