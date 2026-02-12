import { Request, Response, NextFunction } from 'express';
import { redisService } from '../../infrastructure/cache';
import { TooManyRequestsError } from '../errors';
import { securityConfig, logger } from '../../config';

interface RateLimitOptions {
    windowMs?: number;
    maxRequests?: number;
    keyPrefix?: string;
}

/**
 * Redis-backed sliding window rate limiter middleware.
 */
export function rateLimiterMiddleware(options: RateLimitOptions = {}) {
    const {
        windowMs = securityConfig.rateLimit.windowMs,
        maxRequests = securityConfig.rateLimit.maxRequests,
        keyPrefix = 'global',
    } = options;

    const windowSeconds = Math.ceil(windowMs / 1000);

    return (req: Request, res: Response, next: NextFunction): void => {
        void (async () => {
            try {
                const identifier = req.ip || req.socket.remoteAddress || 'unknown';
                const key = `${keyPrefix}:${identifier}`;

                const result = await redisService.checkRateLimit(key, maxRequests, windowSeconds);

                // Set rate limit headers
                res.setHeader('X-RateLimit-Limit', maxRequests);
                res.setHeader('X-RateLimit-Remaining', result.remaining);

                if (!result.allowed) {
                    res.setHeader('Retry-After', result.retryAfter);
                    logger.warn('Rate limit exceeded', {
                        ip: identifier,
                        keyPrefix,
                        remaining: result.remaining,
                    });
                    throw new TooManyRequestsError('Rate limit exceeded. Please try again later.');
                }

                next();
            } catch (error) {
                if (error instanceof TooManyRequestsError) {
                    next(error);
                    return;
                }
                logger.error('Rate limiter error', { error });
                next(); // Fail open
            }
        })();
    };
}

/**
 * Stricter rate limiter for login endpoint.
 */
export function loginRateLimiter() {
    return rateLimiterMiddleware({
        windowMs: securityConfig.rateLimit.loginWindowMs,
        maxRequests: securityConfig.rateLimit.loginMax,
        keyPrefix: 'login',
    });
}
