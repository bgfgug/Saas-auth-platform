import { Request, Response, NextFunction } from 'express';
import { redisService } from '../../infrastructure/cache';
import { ForbiddenError } from '../errors';
import { logger } from '../../config';

/**
 * IP ban middleware — checks if the request IP is in the Redis blacklist
 * or the database IpBlacklist table.
 */
export function ipBanMiddleware(req: Request, _res: Response, next: NextFunction): void {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';

    redisService
        .isIpBanned(ip)
        .then((isBanned) => {
            if (isBanned) {
                logger.warn('Blocked request from banned IP', { ip, path: req.path });
                next(new ForbiddenError('Access denied from this IP address'));
                return;
            }
            next();
        })
        .catch((error: Error) => {
            logger.error('IP ban check error', { error: error.message, ip });
            next(); // Fail open
        });
}
