import { useState } from 'react';
import { useAdminUsers, useBanUser, useUnbanUser } from '@/hooks/useAdmin';
import { Card, Button, Badge, ErrorBanner, TableSkeleton } from '@/components/common';
import { MagnifyingGlassIcon, NoSymbolIcon, CheckCircleIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

export default function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { data, isLoading, error, refetch } = useAdminUsers({ page, limit: 10, search: search || undefined });
  const banMutation = useBanUser();
  const unbanMutation = useUnbanUser();

  if (error) return <ErrorBanner message="Failed to load users" onRetry={() => refetch()} />;

  const users = data?.data || [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-100">User Management</h1>
          <p className="text-surface-400 mt-1">View and manage platform users</p>
        </div>
        <div className="relative w-72">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-surface-500" />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-surface-700 bg-surface-900/50 text-sm text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500"
          />
        </div>
      </div>

      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={5} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-surface-800 bg-surface-900/80">
                <tr>
                  <th className="text-left p-4 text-surface-400 font-medium">User</th>
                  <th className="text-left p-4 text-surface-400 font-medium">Roles</th>
                  <th className="text-left p-4 text-surface-400 font-medium">Status</th>
                  <th className="text-left p-4 text-surface-400 font-medium">Joined</th>
                  <th className="p-4"></th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-surface-800/50 hover:bg-surface-800/30 transition-colors">
                    <td className="p-4">
                      <div>
                        <p className="text-surface-200 font-medium">{user.firstName} {user.lastName}</p>
                        <p className="text-xs text-surface-500">{user.email}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-1 flex-wrap">
                        {user.roles.map((r) => (
                          <Badge key={r} variant="info">{r}</Badge>
                        ))}
                      </div>
                    </td>
                    <td className="p-4">
                      {user.isBanned ? (
                        <Badge variant="danger">Banned</Badge>
                      ) : user.isActive ? (
                        <Badge variant="success">Active</Badge>
                      ) : (
                        <Badge variant="warning">Inactive</Badge>
                      )}
                    </td>
                    <td className="p-4 text-surface-400 text-xs">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      {user.isBanned ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={<CheckCircleIcon className="h-4 w-4 text-accent-400" />}
                          onClick={() => unbanMutation.mutate(user.id)}
                          isLoading={unbanMutation.isPending}
                        >
                          Unban
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={<NoSymbolIcon className="h-4 w-4 text-danger-400" />}
                          onClick={() => banMutation.mutate({ userId: user.id, reason: 'Admin action' })}
                          isLoading={banMutation.isPending}
                        >
                          Ban
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan={5} className="p-8 text-center text-surface-500">No users found</td></tr>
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
