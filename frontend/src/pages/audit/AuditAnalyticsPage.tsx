import { useAuditAnalytics } from '@/hooks/useAudit';
import { Card, StatsCard, ErrorBanner, TableSkeleton } from '@/components/common';
import { ChartBarIcon, ShieldCheckIcon, ExclamationTriangleIcon, GlobeAltIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

export default function AuditAnalyticsPage() {
  const { data: analytics, isLoading, error, refetch } = useAuditAnalytics();

  if (isLoading) return <TableSkeleton rows={6} />;
  if (error) return <ErrorBanner message="Failed to load analytics" onRetry={() => refetch()} />;
  if (!analytics) return null;

  const successCount = analytics.byStatus['SUCCESS'] || 0;
  const failureCount = analytics.byStatus['FAILURE'] || 0;
  const successRate = analytics.totalEvents > 0
    ? Math.round((successCount / analytics.totalEvents) * 100)
    : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-surface-100">Security Analytics</h1>
        <p className="text-surface-400 mt-1">Insights into platform security events</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Events"
          value={analytics.totalEvents.toLocaleString()}
          icon={<ChartBarIcon className="h-6 w-6" />}
        />
        <StatsCard
          title="Success Rate"
          value={`${successRate}%`}
          icon={<ShieldCheckIcon className="h-6 w-6" />}
          trend={{ value: `${successCount} events`, positive: true }}
        />
        <StatsCard
          title="Failed Events"
          value={failureCount.toLocaleString()}
          icon={<ExclamationTriangleIcon className="h-6 w-6" />}
          trend={failureCount > 0 ? { value: `${failureCount} events`, positive: false } : undefined}
        />
        <StatsCard
          title="Top IPs"
          value={analytics.topIps.length}
          icon={<GlobeAltIcon className="h-6 w-6" />}
        />
      </div>

      {/* Events by Action */}
      <Card>
        <h2 className="text-lg font-semibold text-surface-200 mb-4">Events by Action</h2>
        <div className="space-y-3">
          {Object.entries(analytics.byAction)
            .sort(([, a], [, b]) => b - a)
            .map(([action, count], i) => {
              const percentage = Math.round((count / analytics.totalEvents) * 100);
              return (
                <motion.div
                  key={action}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-surface-300">{action}</span>
                    <span className="text-surface-500">{count} ({percentage}%)</span>
                  </div>
                  <div className="h-2 bg-surface-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.6, delay: 0.2 + i * 0.05 }}
                      className="h-full bg-gradient-to-r from-primary-500 to-primary-400 rounded-full"
                    />
                  </div>
                </motion.div>
              );
            })}
        </div>
      </Card>

      {/* Top IPs */}
      {analytics.topIps.length > 0 && (
        <Card>
          <h2 className="text-lg font-semibold text-surface-200 mb-4">Top IP Addresses</h2>
          <div className="space-y-2">
            {analytics.topIps.map((entry, i) => (
              <motion.div
                key={entry.ip}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between py-2 border-b border-surface-800 last:border-0"
              >
                <span className="font-mono text-sm text-surface-300">{entry.ip}</span>
                <span className="text-xs text-surface-500">{entry.count} events</span>
              </motion.div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
