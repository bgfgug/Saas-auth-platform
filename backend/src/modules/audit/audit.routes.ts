import { Router } from 'express';
import { auditController } from './audit.controller';
import { authGuard, roleGuard } from '../../core/guards';

const router = Router();

// All audit routes require authentication + admin role
router.use(authGuard, roleGuard('ADMIN', 'SUPER_ADMIN'));

router.get('/logs', auditController.getLogs);
router.get('/analytics', auditController.getAnalytics);

export default router;
