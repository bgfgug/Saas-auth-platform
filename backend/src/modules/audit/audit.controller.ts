import { Request, Response } from 'express';
import { auditService } from './audit.service';
import { queryAuditLogsSchema } from './dtos';
import { asyncHandler } from '../../core/utils';
import { ApiResponse, PaginatedResponse } from '../../core/types';
import { IAuditLogEntry, IAuditAnalytics } from './interfaces';

class AuditController {
    /**
     * GET /audit/logs
     */
    getLogs = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const params = queryAuditLogsSchema.parse(req.query);
        const { logs, total } = await auditService.queryLogs(params);

        const response: PaginatedResponse<IAuditLogEntry> = {
            success: true,
            message: 'Audit logs retrieved',
            data: logs,
            meta: {
                page: params.page,
                limit: params.limit,
                total,
                totalPages: Math.ceil(total / params.limit),
            },
            traceId: req.traceId,
        };

        res.status(200).json(response);
    });

    /**
     * GET /audit/analytics
     */
    getAnalytics = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
        const analytics = await auditService.getAnalytics(startDate, endDate);

        const response: ApiResponse<IAuditAnalytics> = {
            success: true,
            message: 'Audit analytics retrieved',
            data: analytics,
            traceId: req.traceId,
        };

        res.status(200).json(response);
    });
}

export const auditController = new AuditController();
