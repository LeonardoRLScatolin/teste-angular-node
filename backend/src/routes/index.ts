import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import activityRoutes from './activity.routes';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', authMiddleware, userRoutes);
router.use('/activities', authMiddleware, activityRoutes);

export default router;
