import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import { attachAdmin, authenticateAdmin } from '../../middlewares/auth.middleware';
import { loginLimiter } from '../../middlewares/rateLimit.middleware';
import { loginSchema } from './auth.validation';
import { login, logout, me } from './auth.controller';

const router = Router();

router.post('/login', loginLimiter, validate({ body: loginSchema }), login);
router.post('/logout', attachAdmin, logout);
router.get('/me', authenticateAdmin, me);

export default router;
