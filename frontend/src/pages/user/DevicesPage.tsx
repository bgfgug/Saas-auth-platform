import { useDevices } from '@/hooks/useUser';
import { Card, Badge, ErrorBanner, TableSkeleton } from '@/components/common';
import { DevicePhoneMobileIcon, ComputerDesktopIcon } from '@heroicons/react/24/outline';

export default function DevicesPage() {
  const { data: devices, isLoading, error, refetch } = useDevices();

  if (isLoading) return <TableSkeleton rows={4} />;
  if (error) return <ErrorBanner message="Failed to load devices" onRetry={() => refetch()} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-100">Registered Devices</h1>
        <p className="text-surface-400 mt-1">Devices linked to your account</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {devices?.map((device) => (
          <Card key={device.id} hover>
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-surface-800">
                {device.deviceType === 'mobile' ? (
                  <DevicePhoneMobileIcon className="h-6 w-6 text-primary-400" />
                ) : (
                  <ComputerDesktopIcon className="h-6 w-6 text-primary-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-surface-200 truncate">
                    {device.deviceName || 'Unknown Device'}
                  </h3>
                  <Badge variant={device.isTrusted ? 'success' : 'warning'}>
                    {device.isTrusted ? 'Trusted' : 'Untrusted'}
                  </Badge>
                </div>
                <p className="text-xs text-surface-400 mt-1">
                  {device.browser} — {device.os}
                </p>
                <p className="text-xs text-surface-500 mt-1">
                  Last used: {new Date(device.lastUsedAt).toLocaleDateString()}
                </p>
                <p className="text-xs text-surface-500 font-mono">
                  IP: {device.lastIpAddress || '—'}
                </p>
              </div>
            </div>
          </Card>
        ))}
        {devices?.length === 0 && (
          <Card className="col-span-2 text-center py-8">
            <p className="text-surface-500">No devices registered</p>
          </Card>
        )}
      </div>
    </div>
  );
}
