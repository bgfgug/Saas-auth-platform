import { useQuery } from '@tanstack/react-query';
import { auditApi } from '@/api/audit.api';

export function useAuditLogs(params: {
  page?: number;
  limit?: number;
  userId?: string;
  action?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  ipAddress?: string;
}) {
  return useQuery({
    queryKey: ['audit', 'logs', params],
    queryFn: () => auditApi.getLogs(params),
  });
}

export function useAuditAnalytics(startDate?: string, endDate?: string) {
  return useQuery({
    queryKey: ['audit', 'analytics', startDate, endDate],
    queryFn: () => auditApi.getAnalytics(startDate, endDate),
    select: (res) => res.data!,
  });
}
