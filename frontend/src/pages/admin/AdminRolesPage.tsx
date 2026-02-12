import { useState } from 'react';
import { useAdminUsers, useAssignRole, useRevokeRole } from '@/hooks/useAdmin';
import { Card, ErrorBanner, TableSkeleton } from '@/components/common';
import { PlusCircleIcon, MinusCircleIcon } from '@heroicons/react/24/outline';

const AVAILABLE_ROLES = ['USER', 'ADMIN', 'SUPER_ADMIN'];

export default function AdminRolesPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading, error, refetch } = useAdminUsers({ page: 1, limit: 50, search: search || undefined });
  const assignMutation = useAssignRole();
  const revokeMutation = useRevokeRole();

  if (error) return <ErrorBanner message="Failed to load users" onRetry={() => refetch()} />;

  const users = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-100">Role Management</h1>
          <p className="text-surface-400 mt-1">Assign and revoke user roles</p>
        </div>
        <div className="w-72">
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-surface-700 bg-surface-900/50 text-sm text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
          />
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : (
        <div className="space-y-3">
          {users.map((user) => (
            <Card key={user.id} hover>
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary-600/20 flex items-center justify-center text-primary-400 text-sm font-bold">
                    {user.firstName[0]}{user.lastName[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-surface-200">{user.firstName} {user.lastName}</p>
                    <p className="text-xs text-surface-500">{user.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {AVAILABLE_ROLES.map((role) => {
                    const hasRole = user.roles.includes(role);
                    return (
                      <button
                        key={role}
                        onClick={() =>
                          hasRole
                            ? revokeMutation.mutate({ userId: user.id, roleId: role })
                            : assignMutation.mutate({ userId: user.id, roleId: role })
                        }
                        disabled={assignMutation.isPending || revokeMutation.isPending}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
                          hasRole
                            ? 'bg-primary-600/20 text-primary-400 border border-primary-500/30 hover:bg-danger-500/20 hover:text-danger-400 hover:border-danger-500/30'
                            : 'bg-surface-800 text-surface-400 border border-surface-700 hover:bg-primary-600/10 hover:text-primary-400 hover:border-primary-500/30'
                        }`}
                      >
                        {hasRole ? (
                          <MinusCircleIcon className="h-3.5 w-3.5" />
                        ) : (
                          <PlusCircleIcon className="h-3.5 w-3.5" />
                        )}
                        {role}
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>
          ))}
          {users.length === 0 && (
            <Card className="text-center py-8">
              <p className="text-surface-500">No users found</p>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
