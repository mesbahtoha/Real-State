import { Router } from 'express';
import { authenticateAdmin } from '../middlewares/auth.middleware';
import { cachePublic, clearPublicOnChange } from '../utils/memoryCache';
import { authorizeRoles } from '../middlewares/role.middleware';

import authRoutes from '../modules/auth/auth.routes';
import propertyPublicRoutes, { adminRouter as adminPropertyRoutes } from '../modules/properties/property.routes';
import categoryPublicRoutes, { adminRouter as adminCategoryRoutes } from '../modules/categories/category.routes';
import propertyTypePublicRoutes, { adminRouter as adminPropertyTypeRoutes } from '../modules/property-types/propertyType.routes';
import amenityPublicRoutes, { adminRouter as adminAmenityRoutes } from '../modules/amenities/amenity.routes';
import locationPublicRoutes, { adminRouter as adminLocationRoutes } from '../modules/locations/location.routes';
import leadPublicRoutes, { adminRouter as adminLeadRoutes } from '../modules/leads/lead.routes';
import visitPublicRoutes, { adminRouter as adminVisitRoutes } from '../modules/visit-requests/visit.routes';
import homepagePublicRoutes, { adminRouter as adminHomepageRoutes } from '../modules/homepage/homepage.routes';
import settingsPublicRoutes, {
  adminRouter as adminSettingsRoutes,
  socialPublicRouter,
  socialAdminRouter,
} from '../modules/settings/settings.routes';
import testimonialPublicRoutes, { adminRouter as adminTestimonialRoutes } from '../modules/testimonials/testimonial.routes';
import faqPublicRoutes, { adminRouter as adminFaqRoutes } from '../modules/faqs/faq.routes';
import seoPublicRoutes, { adminRouter as adminSeoRoutes } from '../modules/seo/seo.routes';
import { adminRouter as adminMediaRoutes } from '../modules/media/media.routes';
import analyticsRoutes from '../modules/analytics/analytics.routes';
import activityRoutes from '../modules/activity-logs/activity.routes';
import adminCoreRoutes from '../modules/admin/admin.routes';

const router = Router();

// ---------- public ----------
router.use('/auth', authRoutes);
router.use('/properties', cachePublic, propertyPublicRoutes);
router.use('/categories', cachePublic, categoryPublicRoutes);
router.use('/property-types', cachePublic, propertyTypePublicRoutes);
router.use('/amenities', cachePublic, amenityPublicRoutes);
router.use('/locations', cachePublic, locationPublicRoutes);
router.use('/leads', leadPublicRoutes);
router.use('/visit-requests', visitPublicRoutes);
router.use('/homepage', cachePublic, homepagePublicRoutes);
router.use('/settings', cachePublic, settingsPublicRoutes);
router.use('/testimonials', cachePublic, testimonialPublicRoutes);
router.use('/faqs', cachePublic, faqPublicRoutes);
router.use('/social-links', cachePublic, socialPublicRouter);
router.use('/seo', cachePublic, seoPublicRoutes);

// ---------- admin (protected) ----------
const adminRouter = Router();
adminRouter.use(authenticateAdmin);
adminRouter.use(authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'));
adminRouter.use(clearPublicOnChange);

adminRouter.use('/', adminCoreRoutes); // /dashboard, /admins (extra guard below for /admins)
adminRouter.use('/properties', adminPropertyRoutes);
adminRouter.use('/categories', adminCategoryRoutes);
adminRouter.use('/property-types', adminPropertyTypeRoutes);
adminRouter.use('/amenities', adminAmenityRoutes);
adminRouter.use('/locations', adminLocationRoutes);
adminRouter.use('/leads', adminLeadRoutes);
adminRouter.use('/visit-requests', adminVisitRoutes);
adminRouter.use('/homepage', adminHomepageRoutes);
adminRouter.use('/settings', adminSettingsRoutes);
adminRouter.use('/social-links', socialAdminRouter);
adminRouter.use('/testimonials', adminTestimonialRoutes);
adminRouter.use('/faqs', adminFaqRoutes);
adminRouter.use('/seo', adminSeoRoutes);
adminRouter.use('/media', adminMediaRoutes);
adminRouter.use('/analytics', analyticsRoutes);
adminRouter.use('/activity-logs', activityRoutes);

router.use('/admin', adminRouter);

export default router;
