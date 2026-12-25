import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import { activityQuerySchema } from './activity.validation';
import { listLogs } from './activity.controller';

const router = Router();

router.get('/', validate({ query: activityQuerySchema }), listLogs);

export default router;
