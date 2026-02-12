import { useState } from 'react';
import { useSessions, useRevokeSession } from '@/hooks/useUser';
import { Card, Button, Badge, ErrorBanner, TableSkeleton } from '@/components/common';
import { TrashIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

export default function SessionsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useSessions(page);
  const revokeMutation = useRevokeSession();

  if (isLoading) return <TableSkeleton rows={5} />;
  if (error) return <ErrorBanner message="Failed to load sessions" onRetry={() => refetch()} />;

  const sessions = data?.data || [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-100">Active Sessions</h1>
        <p className="text-surface-400 mt-1">Manage your login sessions across devices</p>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-surface-800 bg-surface-900/80">
              <tr>
                <th className="text-left p-4 text-surface-400 font-medium">IP Address</th>
                <th className="text-left p-4 text-surface-400 font-medium">Device</th>
                <th className="text-left p-4 text-surface-400 font-medium">Last Active</th>
                <th className="text-left p-4 text-surface-400 font-medium">Status</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((session) => (
                <tr key={session.id} className="border-b border-surface-800/50 hover:bg-surface-800/30 transition-colors">
                  <td className="p-4 text-surface-200 font-mono text-xs">{session.ipAddress}</td>
                  <td className="p-4 text-surface-300 max-w-[200px] truncate">{session.deviceName || session.userAgent || '—'}</td>
                  <td className="p-4 text-surface-400 text-xs">{new Date(session.lastActiveAt).toLocaleString()}</td>
                  <td className="p-4">
                    <Badge variant={session.isRevoked ? 'danger' : 'success'}>
                      {session.isRevoked ? 'Revoked' : 'Active'}
                    </Badge>
                  </td>
                  <td className="p-4">
                    {!session.isRevoked && (
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={<TrashIcon className="h-4 w-4 text-danger-400" />}
                        onClick={() => revokeMutation.mutate(session.id)}
                        isLoading={revokeMutation.isPending}
                      >
                        Revoke
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
              {sessions.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-surface-500">No sessions found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            icon={<ChevronLeftIcon className="h-4 w-4" />}
          >
            Previous
          </Button>
          <span className="text-sm text-surface-400">
            Page {page} of {meta.totalPages}
          </span>
          <Button
            variant="ghost"
            size="sm"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
            icon={<ChevronRightIcon className="h-4 w-4" />}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
