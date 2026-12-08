import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { requireOrganization } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import { singleImage } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import { loginSchema, profileSchema, signupSchema } from '../validators/auth.js';

export const authRoutes = Router();

authRoutes.post('/signup', loginLimiter, singleImage('logo'), validateBody(signupSchema), auth.signup);
authRoutes.post('/login', loginLimiter, validateBody(loginSchema), auth.login);
authRoutes.post('/logout', auth.logout);
authRoutes.get('/me', requireOrganization, auth.getProfile);
authRoutes.put('/me', requireOrganization, validateBody(profileSchema), auth.updateProfile);
