export interface IAuditLogEntry {
    id: string;
    userId: string | null;
    action: string;
    resource: string | null;
    ipAddress: string | null;
    userAgent: string | null;
    status: string;
    metadata: Record<string, unknown> | null;
    traceId: string | null;
    createdAt: Date;
    userEmail?: string;
}

export interface IAuditAnalytics {
    totalEvents: number;
    byAction: Record<string, number>;
    byStatus: Record<string, number>;
    topIps: Array<{ ip: string; count: number }>;
}
