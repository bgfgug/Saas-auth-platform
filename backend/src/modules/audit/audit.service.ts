import { auditRepository, AuditRepository } from './audit.repository';
import { IAuditLogEntry, IAuditAnalytics } from './interfaces';

export class AuditService {
    private repository: AuditRepository;

    constructor() {
        this.repository = auditRepository;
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
        return this.repository.queryLogs(params);
    }

    async getAnalytics(startDate?: string, endDate?: string): Promise<IAuditAnalytics> {
        return this.repository.getAnalytics(startDate, endDate);
    }
}

export const auditService = new AuditService();
