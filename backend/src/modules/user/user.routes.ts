import { Router } from 'express';
import { userController } from './user.controller';
import { authGuard } from '../../core/guards';

const router = Router();

// All user routes require authentication
router.use(authGuard);

router.get('/profile', userController.getProfile);
router.patch('/profile', userController.updateProfile);
router.post('/change-password', userController.changePassword);
router.get('/sessions', userController.getSessions);
router.get('/devices', userController.getDevices);
router.delete('/sessions/:sessionId', userController.revokeSession);

export default router;
