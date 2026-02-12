import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from './app-error';
import { logger } from '../../config';
import { tracingService } from '../../infrastructure/tracing';

interface ErrorResponse {
    success: false;
    error: {
        code: string;
        message: string;
        details?: unknown;
        traceId?: string;
    };
}

export function globalErrorHandler(
    err: Error,
    req: Request,
    res: Response,
    _next: NextFunction,
): void {
    const traceId = tracingService.getCurrentTraceId() || req.traceId;

    // Zod validation errors
    if (err instanceof ZodError) {
        const formatted = err.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
        }));

        logger.warn('Validation error', { traceId, errors: formatted, path: req.path });

        const response: ErrorResponse = {
            success: false,
            error: {
                code: 'VALIDATION_ERROR',
                message: 'Validation failed',
                details: formatted,
                traceId,
            },
        };

        res.status(422).json(response);
        return;
    }

    // Operational AppErrors
    if (err instanceof AppError) {
        if (err.statusCode >= 500) {
            logger.error(err.message, {
                traceId,
                code: err.code,
                statusCode: err.statusCode,
                stack: err.stack,
                path: req.path,
            });
        } else {
            logger.warn(err.message, {
                traceId,
                code: err.code,
                statusCode: err.statusCode,
                path: req.path,
            });
        }

        const response: ErrorResponse = {
            success: false,
            error: {
                code: err.code,
                message: err.message,
                details: err.details,
                traceId,
            },
        };

        res.status(err.statusCode).json(response);
        return;
    }

    // Unknown errors
    logger.error('Unhandled error', {
        traceId,
        message: err.message,
        stack: err.stack,
        path: req.path,
    });

    const response: ErrorResponse = {
        success: false,
        error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'An unexpected error occurred',
            traceId,
        },
    };

    res.status(500).json(response);
}
