import { cn } from '@/lib/cn';
import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'success' | 'danger' | 'warning' | 'info';
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    default: 'bg-surface-800 text-surface-300 border-surface-700',
    success: 'bg-accent-500/10 text-accent-400 border-accent-500/20',
    danger: 'bg-danger-500/10 text-danger-400 border-danger-500/20',
    warning: 'bg-warning-500/10 text-warning-400 border-warning-500/20',
    info: 'bg-primary-500/10 text-primary-400 border-primary-500/20',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
