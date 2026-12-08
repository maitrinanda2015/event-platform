import { Router } from 'express';
import * as publicPages from '../controllers/publicController.js';
import { lookupLimiter, registrationLimiter } from '../middleware/rateLimit.js';
import { registrationFiles } from '../middleware/upload.js';

export const publicRoutes = Router();

publicRoutes.get('/events/:slug', publicPages.getEvent);
publicRoutes.post('/events/:slug/registrations', registrationLimiter, registrationFiles, publicPages.register);
publicRoutes.get('/events/:slug/registrations/:registrationId', lookupLimiter, publicPages.getConfirmation);
