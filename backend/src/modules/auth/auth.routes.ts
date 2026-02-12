import { Router } from 'express';
import { authController } from './auth.controller';
import { authGuard } from '../../core/guards';
import {
    rateLimiterMiddleware,
    loginRateLimiter,
    idempotencyMiddleware,
} from '../../core/middleware';

const router = Router();

// ── Public Routes ─────────────────────────────

// POST /auth/signup — with idempotency
router.post(
    '/signup',
    rateLimiterMiddleware({ keyPrefix: 'signup', maxRequests: 10, windowMs: 900000 }),
    idempotencyMiddleware,
    authController.signup,
);

// POST /auth/verify-otp
router.post(
    '/verify-otp',
    rateLimiterMiddleware({ keyPrefix: 'verify-otp', maxRequests: 10, windowMs: 300000 }),
    authController.verifyOtp,
);

// POST /auth/login — with stricter rate limit
router.post(
    '/login',
    loginRateLimiter(),
    idempotencyMiddleware,
    authController.login,
);

// POST /auth/refresh
router.post(
    '/refresh',
    rateLimiterMiddleware({ keyPrefix: 'refresh', maxRequests: 30, windowMs: 900000 }),
    authController.refresh,
);

// POST /auth/resend-otp
router.post(
    '/resend-otp',
    rateLimiterMiddleware({ keyPrefix: 'resend-otp', maxRequests: 3, windowMs: 300000 }),
    authController.resendOtp,
);

// ── Protected Routes ──────────────────────────

// POST /auth/logout — requires auth
router.post('/logout', authGuard, authController.logout);

export default router;
