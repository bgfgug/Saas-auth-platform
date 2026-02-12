import { Router } from 'express';
import { adminController } from './admin.controller';
import { authGuard } from '../../core/guards';
import { roleGuard } from '../../core/guards';

const router = Router();

// All admin routes require authentication + admin role
router.use(authGuard, roleGuard('ADMIN', 'SUPER_ADMIN'));

router.get('/users', adminController.listUsers);
router.post('/users/ban', adminController.banUser);
router.post('/users/unban', adminController.unbanUser);
router.post('/ip/ban', adminController.banIp);
router.post('/ip/unban', adminController.unbanIp);
router.get('/ip/banned', adminController.listBannedIps);
router.post('/roles/assign', adminController.assignRole);
router.post('/roles/revoke', adminController.revokeRole);

export default router;
