import { Request, Response, NextFunction } from 'express';
import { redisService } from '../../infrastructure/cache';
import { ConflictError } from '../errors';
import { logger } from '../../config';

/**
 * Idempotency middleware — caches responses for POST/PUT/PATCH requests
 * that include an X-Idempotency-Key header.
 */
export function idempotencyMiddleware(req: Request, res: Response, next: NextFunction): void {
    // Only apply to state-changing methods
    if (!['POST', 'PUT', 'PATCH'].includes(req.method)) {
        next();
        return;
    }

    const idempotencyKey = req.headers['x-idempotency-key'] as string | undefined;

    if (!idempotencyKey) {
        next();
        return;
    }

    const cacheKey = `${req.method}:${req.path}:${idempotencyKey}`;

    redisService
        .getIdempotencyResult(cacheKey)
        .then((cachedResult) => {
            if (cachedResult) {
                logger.info('Idempotency cache hit', { idempotencyKey, path: req.path });

                const parsed = JSON.parse(cachedResult) as {
                    statusCode: number;
                    body: unknown;
                };

                res.status(parsed.statusCode).json(parsed.body);
                return;
            }

            // Monkey-patch res.json to cache the response
            const originalJson = res.json.bind(res);
            res.json = function (body: unknown): Response {
                // Only cache successful responses
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    const resultToCache = JSON.stringify({
                        statusCode: res.statusCode,
                        body,
                    });

                    redisService.setIdempotencyResult(cacheKey, resultToCache).catch((err: Error) => {
                        logger.error('Failed to cache idempotency result', { error: err.message });
                    });
                }

                return originalJson(body) as Response;
            };

            next();
        })
        .catch((error: Error) => {
            logger.error('Idempotency middleware error', { error: error.message });
            next(); // Fail open
        });
}
