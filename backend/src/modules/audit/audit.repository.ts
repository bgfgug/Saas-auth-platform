import { PrismaClient, Prisma } from '@prisma/client';
import { getPrismaClient } from '../../config';
import { IAuditLogEntry, IAuditAnalytics } from './interfaces';

export class AuditRepository {
    private prisma: PrismaClient;

    constructor() {
        this.prisma = getPrismaClient();
    }

    async queryLogs(params: {
        page: number;
        limit: number;
        userId?: string;
        action?: string;
        status?: string;
        startDate?: string;
        endDate?: string;
        ipAddress?: string;
    }): Promise<{ logs: IAuditLogEntry[]; total: number }> {
        const where: Prisma.AuditLogWhereInput = {
            ...(params.userId && { userId: params.userId }),
            ...(params.action && { action: params.action }),
            ...(params.status && { status: params.status }),
            ...(params.ipAddress && { ipAddress: params.ipAddress }),
            ...((params.startDate || params.endDate) && {
                createdAt: {
                    ...(params.startDate && { gte: new Date(params.startDate) }),
                    ...(params.endDate && { lte: new Date(params.endDate) }),
                },
            }),
        };

        const [logs, total] = await Promise.all([
            this.prisma.auditLog.findMany({
                where,
                include: { user: { select: { email: true } } },
                orderBy: { createdAt: 'desc' },
                skip: (params.page - 1) * params.limit,
                take: params.limit,
            }),
            this.prisma.auditLog.count({ where }),
        ]);

        return {
            logs: logs.map((l) => ({
                id: l.id,
                userId: l.userId,
                action: l.action,
                resource: l.resource,
                ipAddress: l.ipAddress,
                userAgent: l.userAgent,
                status: l.status,
                metadata: l.metadata as Record<string, unknown> | null,
                traceId: l.traceId,
                createdAt: l.createdAt,
                userEmail: l.user?.email,
            })),
            total,
        };
    }

    /**
     * Analytics using raw SQL for aggregation performance.
     */
    async getAnalytics(startDate?: string, endDate?: string): Promise<IAuditAnalytics> {
        const dateFilter = startDate && endDate
            ? Prisma.sql`WHERE created_at BETWEEN ${new Date(startDate)} AND ${new Date(endDate)}`
            : startDate
                ? Prisma.sql`WHERE created_at >= ${new Date(startDate)}`
                : endDate
                    ? Prisma.sql`WHERE created_at <= ${new Date(endDate)}`
                    : Prisma.empty;

        // Total events
        const totalResult = await this.prisma.$queryRaw<[{ count: bigint }]>`
      SELECT COUNT(*) as count FROM audit_logs ${dateFilter}
    `;
        const totalEvents = Number(totalResult[0]?.count ?? 0);

        // By action
        const actionResults = await this.prisma.$queryRaw<Array<{ action: string; count: bigint }>>`
      SELECT action, COUNT(*) as count FROM audit_logs ${dateFilter} GROUP BY action ORDER BY count DESC
    `;
        const byAction: Record<string, number> = {};
        for (const row of actionResults) {
            byAction[row.action] = Number(row.count);
        }

        // By status
        const statusResults = await this.prisma.$queryRaw<Array<{ status: string; count: bigint }>>`
      SELECT status, COUNT(*) as count FROM audit_logs ${dateFilter} GROUP BY status ORDER BY count DESC
    `;
        const byStatus: Record<string, number> = {};
        for (const row of statusResults) {
            byStatus[row.status] = Number(row.count);
        }

        // Top IPs
        const ipResults = await this.prisma.$queryRaw<Array<{ ip_address: string; count: bigint }>>`
      SELECT ip_address, COUNT(*) as count FROM audit_logs
      ${dateFilter}
      ${dateFilter === Prisma.empty ? Prisma.sql`WHERE` : Prisma.sql`AND`} ip_address IS NOT NULL
      GROUP BY ip_address ORDER BY count DESC LIMIT 10
    `;
        const topIps = ipResults.map((row) => ({
            ip: row.ip_address,
            count: Number(row.count),
        }));

        return { totalEvents, byAction, byStatus, topIps };
    }
}

export const auditRepository = new AuditRepository();
