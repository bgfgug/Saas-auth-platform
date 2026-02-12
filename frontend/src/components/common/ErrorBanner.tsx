import { ExclamationTriangleIcon, ArrowPathIcon, XCircleIcon, InformationCircleIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

interface ErrorBannerProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  variant?: 'error' | 'warning' | 'info';
  className?: string;
}

export function ErrorBanner({ title, message, onRetry, variant = 'error', className }: ErrorBannerProps) {
  const variants = {
    error: {
      bg: 'bg-danger-500/10 border-danger-500/20',
      icon: <XCircleIcon className="h-5 w-5 text-danger-400" />,
      title: 'text-danger-400',
    },
    warning: {
      bg: 'bg-warning-500/10 border-warning-500/20',
      icon: <ExclamationTriangleIcon className="h-5 w-5 text-warning-400" />,
      title: 'text-warning-400',
    },
    info: {
      bg: 'bg-primary-500/10 border-primary-500/20',
      icon: <InformationCircleIcon className="h-5 w-5 text-primary-400" />,
      title: 'text-primary-400',
    },
  };

  const style = variants[variant];

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('rounded-xl border p-4', style.bg, className)}
    >
      <div className="flex items-start gap-3">
        <div className="shrink-0 mt-0.5">{style.icon}</div>
        <div className="flex-1 min-w-0">
          {title && <p className={cn('text-sm font-semibold mb-1', style.title)}>{title}</p>}
          <p className="text-sm text-surface-300">{message}</p>
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="shrink-0 flex items-center gap-1.5 text-xs text-surface-400 hover:text-surface-200 transition-colors px-2 py-1 rounded-lg hover:bg-surface-800"
          >
            <ArrowPathIcon className="h-3.5 w-3.5" />
            Retry
          </button>
        )}
      </div>
    </motion.div>
  );
}
