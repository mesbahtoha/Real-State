import { Router } from 'express';
import { listLogs } from './activity.controller';

const router = Router();

router.get('/', listLogs);

export default router;
