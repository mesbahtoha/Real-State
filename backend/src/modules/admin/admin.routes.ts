import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { listAdmins, createAdmin, updateAdmin, deleteAdmin, dashboard } from './admin.controller';
import { createAdminSchema, updateAdminSchema, adminIdParam, adminQuerySchema } from './admin.validation';

const router = Router();
const superOnly = authorizeRoles('SUPER_ADMIN');

router.get('/dashboard', dashboard);
router.get('/admins', superOnly, validate({ query: adminQuerySchema }), listAdmins);
router.post('/admins', superOnly, validate({ body: createAdminSchema }), createAdmin);
router.patch('/admins/:id', superOnly, validate({ params: adminIdParam, body: updateAdminSchema }), updateAdmin);
router.delete('/admins/:id', superOnly, validate({ params: adminIdParam }), deleteAdmin);

export default router;
