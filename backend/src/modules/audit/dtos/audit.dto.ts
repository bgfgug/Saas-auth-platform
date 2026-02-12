import { z } from 'zod';

export const queryAuditLogsSchema = z.object({
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(20),
    userId: z.string().uuid().optional(),
    action: z.string().max(100).optional(),
    status: z.enum(['SUCCESS', 'FAILURE', 'BLOCKED']).optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    ipAddress: z.string().max(45).optional(),
});

export type QueryAuditLogsDto = z.infer<typeof queryAuditLogsSchema>;
