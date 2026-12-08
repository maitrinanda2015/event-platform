import { Router } from 'express';
import { getDashboard } from '../controllers/eventController.js';
import { uploadImage } from '../controllers/uploadController.js';
import { requireOrganization } from '../middleware/auth.js';
import { singleImage } from '../middleware/upload.js';
import { adminRoutes } from './adminRoutes.js';
import { authRoutes } from './authRoutes.js';
import { eventRoutes } from './eventRoutes.js';
import { publicRoutes } from './publicRoutes.js';

export const apiRoutes = Router();

apiRoutes.get('/health', (req, res) => res.json({ status: 'ok' }));
apiRoutes.use('/auth', authRoutes);
apiRoutes.use('/events', eventRoutes);
apiRoutes.use('/public', publicRoutes);
apiRoutes.use('/admin', adminRoutes);
apiRoutes.get('/dashboard', requireOrganization, getDashboard);
apiRoutes.post('/uploads', requireOrganization, singleImage('image'), uploadImage);
