import { Router } from 'express';
import { overview, propertiesStats, leadsStats, viewsStats } from './analytics.controller';

const router = Router();

router.get('/overview', overview);
router.get('/properties', propertiesStats);
router.get('/leads', leadsStats);
router.get('/views', viewsStats);

export default router;
