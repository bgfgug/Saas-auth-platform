import { Request, Response, NextFunction } from 'express';
import { logger } from '../../config';

/**
 * Request logger middleware — logs method, URL, status, and duration for each request.
 */
export function requestLoggerMiddleware(req: Request, res: Response, next: NextFunction): void {
    req.startTime = Date.now();

    const { method, originalUrl, ip } = req;

    // Log on response finish
    res.on('finish', () => {
        const duration = Date.now() - (req.startTime || Date.now());
        const { statusCode } = res;

        const logData = {
            method,
            url: originalUrl,
            statusCode,
            duration: `${duration}ms`,
            ip,
            userAgent: req.get('user-agent'),
            traceId: req.traceId,
        };

        if (statusCode >= 500) {
            logger.error('Request completed with server error', logData);
        } else if (statusCode >= 400) {
            logger.warn('Request completed with client error', logData);
        } else {
            logger.info('Request completed', logData);
        }
    });

    next();
}
