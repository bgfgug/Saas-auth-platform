import { Request, Response, NextFunction } from 'express';
import { tracingService } from '../../infrastructure/tracing';
import { v4 as uuidv4 } from 'uuid';

/**
 * Trace middleware — attaches OpenTelemetry trace ID to request.
 * Falls back to a UUID if no active span exists.
 */
export function traceMiddleware(req: Request, _res: Response, next: NextFunction): void {
    const traceId = tracingService.getCurrentTraceId() || uuidv4();
    req.traceId = traceId;
    next();
}
