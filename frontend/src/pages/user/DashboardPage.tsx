import { motion } from 'framer-motion';
import { StatsCard } from '@/components/common';
import { useAuthStore } from '@/store/auth.store';
import {
  UsersIcon,
  ShieldCheckIcon,
  ClockIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-surface-100">
          Welcome back, <span className="text-primary-400">{user?.firstName}</span>
        </h1>
        <p className="text-surface-400 mt-1">Here's your security overview</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Active Sessions"
          value="3"
          icon={<ShieldCheckIcon className="h-6 w-6" />}
          trend={{ value: '1 new', positive: true }}
        />
        <StatsCard
          title="Registered Devices"
          value="5"
          icon={<UsersIcon className="h-6 w-6" />}
        />
        <StatsCard
          title="Last Login"
          value="2m ago"
          icon={<ClockIcon className="h-6 w-6" />}
        />
        <StatsCard
          title="Security Score"
          value="92%"
          icon={<ChartBarIcon className="h-6 w-6" />}
          trend={{ value: '5% up', positive: true }}
        />
      </div>

      {/* Recent Activity Placeholder */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl border border-surface-800 bg-surface-900/60 p-6"
      >
        <h2 className="text-lg font-semibold text-surface-200 mb-4">Recent Activity</h2>
        <div className="space-y-3">
          {[
            { action: 'Login from Chrome on Windows', time: '2 minutes ago', status: 'success' },
            { action: 'Password changed', time: '3 days ago', status: 'success' },
            { action: 'New device registered', time: '1 week ago', status: 'info' },
            { action: 'Failed login attempt blocked', time: '2 weeks ago', status: 'warning' },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="flex items-center justify-between py-3 border-b border-surface-800 last:border-0"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`h-2 w-2 rounded-full ${
                    item.status === 'success'
                      ? 'bg-accent-400'
                      : item.status === 'warning'
                        ? 'bg-warning-400'
                        : 'bg-primary-400'
                  }`}
                />
                <span className="text-sm text-surface-300">{item.action}</span>
              </div>
              <span className="text-xs text-surface-500">{item.time}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
