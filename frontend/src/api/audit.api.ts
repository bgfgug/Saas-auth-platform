import { apiClient } from './client';
import type {
  ApiResponse,
  PaginatedResponse,
  AuditLogEntry,
  AuditAnalytics,
} from '@/types';

export const auditApi = {
  getLogs(params: {
    page?: number;
    limit?: number;
    userId?: string;
    action?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    ipAddress?: string;
  }): Promise<PaginatedResponse<AuditLogEntry>> {
    return apiClient.get('/audit/logs', { params }).then((r) => r.data);
  },

  getAnalytics(startDate?: string, endDate?: string): Promise<ApiResponse<AuditAnalytics>> {
    return apiClient.get('/audit/analytics', { params: { startDate, endDate } }).then((r) => r.data);
  },
};
