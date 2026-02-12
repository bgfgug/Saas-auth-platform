import { cn } from '@/lib/cn';
import { ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { forwardRef, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-surface-300">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full rounded-xl border bg-surface-900/50 px-4 py-2.5 text-sm text-surface-100',
              'placeholder:text-surface-500',
              'transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500',
              error
                ? 'border-danger-500/50 focus:ring-danger-500/40 focus:border-danger-500'
                : 'border-surface-700 hover:border-surface-600',
              className,
            )}
            {...props}
          />
          {error && (
            <ExclamationCircleIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-danger-400" />
          )}
        </div>
        {error && (
          <p className="text-xs text-danger-400 flex items-center gap-1">{error}</p>
        )}
        {hint && !error && (
          <p className="text-xs text-surface-500">{hint}</p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';
