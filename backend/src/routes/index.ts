import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import userRoutes from '../modules/user/user.routes';
import adminRoutes from '../modules/admin/admin.routes';
import auditRoutes from '../modules/audit/audit.routes';

const router = Router();

// Health check
router.get('/health', (_req, res) => {
    res.status(200).json({
        success: true,
        message: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
    });
});

// Mount module routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);
router.use('/audit', auditRoutes);

export default router;
