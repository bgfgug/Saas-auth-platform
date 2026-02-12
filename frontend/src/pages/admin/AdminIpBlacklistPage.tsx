import { useState } from 'react';
import { useBannedIps, useBanIp, useUnbanIp } from '@/hooks/useAdmin';
import { Card, Button, Input, Badge, ErrorBanner, TableSkeleton } from '@/components/common';
import { PlusIcon, TrashIcon, GlobeAltIcon } from '@heroicons/react/24/outline';

export default function AdminIpBlacklistPage() {
  const { data: ips, isLoading, error, refetch } = useBannedIps();
  const banMutation = useBanIp();
  const unbanMutation = useUnbanIp();

  const [showForm, setShowForm] = useState(false);
  const [ipAddress, setIpAddress] = useState('');
  const [reason, setReason] = useState('');
  const [duration, setDuration] = useState('');

  if (error) return <ErrorBanner message="Failed to load IP blacklist" onRetry={() => refetch()} />;

  const handleBan = (e: React.FormEvent) => {
    e.preventDefault();
    banMutation.mutate(
      { ipAddress, reason: reason || undefined, durationHours: duration ? parseInt(duration) : undefined },
      { onSuccess: () => { setShowForm(false); setIpAddress(''); setReason(''); setDuration(''); } },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-100">IP Blacklist</h1>
          <p className="text-surface-400 mt-1">Manage banned IP addresses</p>
        </div>
        <Button icon={<PlusIcon className="h-4 w-4" />} onClick={() => setShowForm(!showForm)}>
          Ban IP
        </Button>
      </div>

      {showForm && (
        <Card>
          <form onSubmit={handleBan} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input label="IP Address" placeholder="192.168.1.1" value={ipAddress} onChange={(e) => setIpAddress(e.target.value)} required />
              <Input label="Reason" placeholder="Suspicious activity" value={reason} onChange={(e) => setReason(e.target.value)} />
              <Input label="Duration (hours)" type="number" placeholder="24" value={duration} onChange={(e) => setDuration(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <Button type="submit" isLoading={banMutation.isPending}>Ban IP</Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={4} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-surface-800 bg-surface-900/80">
                <tr>
                  <th className="text-left p-4 text-surface-400 font-medium">IP Address</th>
                  <th className="text-left p-4 text-surface-400 font-medium">Reason</th>
                  <th className="text-left p-4 text-surface-400 font-medium">Expires</th>
                  <th className="text-left p-4 text-surface-400 font-medium">Banned At</th>
                  <th className="p-4"></th>
                </tr>
              </thead>
              <tbody>
                {ips?.map((ip) => (
                  <tr key={ip.id} className="border-b border-surface-800/50 hover:bg-surface-800/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <GlobeAltIcon className="h-4 w-4 text-danger-400" />
                        <span className="font-mono text-surface-200">{ip.ipAddress}</span>
                      </div>
                    </td>
                    <td className="p-4 text-surface-300">{ip.reason || '—'}</td>
                    <td className="p-4 text-surface-400 text-xs">
                      {ip.expiresAt ? new Date(ip.expiresAt).toLocaleString() : <Badge variant="danger">Permanent</Badge>}
                    </td>
                    <td className="p-4 text-surface-400 text-xs">{new Date(ip.createdAt).toLocaleDateString()}</td>
                    <td className="p-4">
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={<TrashIcon className="h-4 w-4 text-accent-400" />}
                        onClick={() => unbanMutation.mutate(ip.ipAddress)}
                        isLoading={unbanMutation.isPending}
                      >
                        Unban
                      </Button>
                    </td>
                  </tr>
                ))}
                {ips?.length === 0 && (
                  <tr><td colSpan={5} className="p-8 text-center text-surface-500">No banned IPs</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
