import { Request, Response, NextFunction } from 'express';
import { UnauthorizedError } from '../errors';
import { verifyAccessToken } from '../utils/token';
import { redisService } from '../../infrastructure/cache';
import { logger } from '../../config';

/**
 * Auth guard middleware — verifies JWT access token from Authorization header.
 * Attaches user payload and sessionId to the request.
 */
export function authGuard(req: Request, _res: Response, next: NextFunction): void {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new UnauthorizedError('Missing or invalid authorization header');
        }

        const token = authHeader.split(' ')[1];

        if (!token) {
            throw new UnauthorizedError('Token not provided');
        }

        const payload = verifyAccessToken(token);

        // Check if token is blacklisted (async, but we handle it)
        redisService
            .isTokenBlacklisted(payload.jti)
            .then((isBlacklisted) => {
                if (isBlacklisted) {
                    next(new UnauthorizedError('Token has been revoked'));
                    return;
                }

                req.user = payload;
                req.sessionId = payload.sessionId;
                next();
            })
            .catch((err: Error) => {
                logger.error('Error checking token blacklist', { error: err.message });
                next(new UnauthorizedError('Authentication failed'));
            });
    } catch (error) {
        if (error instanceof UnauthorizedError) {
            next(error);
            return;
        }

        // JWT verification errors
        const err = error as Error;
        if (err.name === 'TokenExpiredError') {
            next(new UnauthorizedError('Token has expired'));
        } else if (err.name === 'JsonWebTokenError') {
            next(new UnauthorizedError('Invalid token'));
        } else {
            next(new UnauthorizedError('Authentication failed'));
        }
    }
}
