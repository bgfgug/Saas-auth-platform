import { useState } from 'react';
import { useAuditLogs } from '@/hooks/useAudit';
import { Card, Button, Badge, ErrorBanner, TableSkeleton } from '@/components/common';
import { ChevronLeftIcon, ChevronRightIcon, FunnelIcon } from '@heroicons/react/24/outline';

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [status, setStatus] = useState('');
  const { data, isLoading, error, refetch } = useAuditLogs({
    page,
    limit: 15,
    action: action || undefined,
    status: status || undefined,
  });

  if (error) return <ErrorBanner message="Failed to load audit logs" onRetry={() => refetch()} />;

  const logs = data?.data || [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-100">Audit Logs</h1>
        <p className="text-surface-400 mt-1">Complete security event trail</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap items-center">
        <FunnelIcon className="h-4 w-4 text-surface-500" />
        <select
          value={action}
          onChange={(e) => { setAction(e.target.value); setPage(1); }}
          className="px-3 py-2 rounded-xl border border-surface-700 bg-surface-900/50 text-sm text-surface-200 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
        >
          <option value="">All Actions</option>
          <option value="LOGIN">Login</option>
          <option value="SIGNUP">Signup</option>
          <option value="LOGOUT">Logout</option>
          <option value="PASSWORD_CHANGE">Password Change</option>
          <option value="USER_BANNED">User Banned</option>
          <option value="IP_BANNED">IP Banned</option>
          <option value="ROLE_ASSIGNED">Role Assigned</option>
        </select>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="px-3 py-2 rounded-xl border border-surface-700 bg-surface-900/50 text-sm text-surface-200 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
        >
          <option value="">All Statuses</option>
          <option value="SUCCESS">Success</option>
          <option value="FAILURE">Failure</option>
        </select>
      </div>

      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={8} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-surface-800 bg-surface-900/80">
                <tr>
                  <th className="text-left p-4 text-surface-400 font-medium">Action</th>
                  <th className="text-left p-4 text-surface-400 font-medium">User</th>
                  <th className="text-left p-4 text-surface-400 font-medium">IP</th>
                  <th className="text-left p-4 text-surface-400 font-medium">Status</th>
                  <th className="text-left p-4 text-surface-400 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-surface-800/50 hover:bg-surface-800/30 transition-colors">
                    <td className="p-4">
                      <Badge variant="info">{log.action}</Badge>
                    </td>
                    <td className="p-4 text-surface-300 text-xs">{log.userEmail || log.userId || '—'}</td>
                    <td className="p-4 text-surface-400 font-mono text-xs">{log.ipAddress || '—'}</td>
                    <td className="p-4">
                      <Badge variant={log.status === 'SUCCESS' ? 'success' : 'danger'}>{log.status}</Badge>
                    </td>
                    <td className="p-4 text-surface-500 text-xs">{new Date(log.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr><td colSpan={5} className="p-8 text-center text-surface-500">No audit logs found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}
            icon={<ChevronLeftIcon className="h-4 w-4" />}>Previous</Button>
          <span className="text-sm text-surface-400">Page {page} of {meta.totalPages}</span>
          <Button variant="ghost" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}
            icon={<ChevronRightIcon className="h-4 w-4" />}>Next</Button>
        </div>
      )}
    </div>
  );
}
