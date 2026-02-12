import { Request, Response, NextFunction } from 'express';
import { anomalyService } from '../../infrastructure/anomaly';
import { TooManyRequestsError } from '../errors';
import { logger } from '../../config';

/**
 * Anomaly detection middleware — checks for suspicious request patterns
 * on authenticated endpoints.
 */
export function anomalyMiddleware(action: string) {
    return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
        try {
            // Only check if user is authenticated
            if (!req.user) {
                next();
                return;
            }

            const ip = req.ip || req.socket.remoteAddress || 'unknown';
            const result = await anomalyService.analyzeRequest(req.user.userId, ip, action);

            if (result.isAnomaly) {
                logger.warn('Anomaly detected — blocking request', {
                    userId: req.user.userId,
                    ip,
                    action,
                    reason: result.reason,
                    count: result.count,
                });
                throw new TooManyRequestsError(result.reason || 'Suspicious activity detected');
            }

            next();
        } catch (error) {
            if (error instanceof TooManyRequestsError) {
                next(error);
                return;
            }
            logger.error('Anomaly middleware error', { error });
            next(); // Fail open
        }
    };
}
