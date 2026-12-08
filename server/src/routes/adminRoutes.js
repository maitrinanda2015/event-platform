import { Router } from 'express';
import * as admin from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import { organizationStatusSchema, takedownSchema } from '../validators/admin.js';
import { loginSchema } from '../validators/auth.js';

export const adminRoutes = Router();

adminRoutes.post('/login', loginLimiter, validateBody(loginSchema), admin.login);
adminRoutes.post('/logout', admin.logout);

adminRoutes.use(requireAdmin);

adminRoutes.get('/me', admin.getProfile);
adminRoutes.get('/overview', admin.getOverview);
adminRoutes.get('/organizations', admin.listOrganizations);
adminRoutes.patch('/organizations/:id', validateBody(organizationStatusSchema), admin.setOrganizationStatus);
adminRoutes.get('/events', admin.listEvents);
adminRoutes.patch('/events/:id', validateBody(takedownSchema), admin.setEventTakedown);
