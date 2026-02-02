import { cn } from '../../lib/utils';
import { ButtonHTMLAttributes, forwardRef } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'outline'
    | 'ghost'
    | 'danger'
    | 'success';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'default',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          // Base styles
          'relative inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
          // Rounded corners
          'rounded-xl',
          // Variants
          {
            // Default - subtle indigo
            'bg-slate-100 text-slate-700 hover:bg-slate-200 focus-visible:ring-slate-500 active:scale-[0.98]':
              variant === 'default',

            // Primary - bold gradient with shine effect
            'overflow-hidden bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/30 before:absolute before:inset-0 before:rounded-xl before:bg-gradient-to-r before:from-white/0 before:via-white/25 before:to-white/0 before:opacity-0 before:transition-opacity hover:from-indigo-500 hover:to-violet-500 hover:shadow-xl hover:shadow-indigo-500/40 hover:before:opacity-100 focus-visible:ring-indigo-500 active:scale-[0.98]':
              variant === 'primary',

            // Secondary - soft indigo background
            'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/50 hover:bg-indigo-100 focus-visible:ring-indigo-500 active:scale-[0.98]':
              variant === 'secondary',

            // Outline - clean border with hover fill
            'border-2 border-slate-200 bg-transparent text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:ring-indigo-500 active:scale-[0.98]':
              variant === 'outline',

            // Ghost - minimal hover effect
            'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-slate-500 active:scale-[0.98]':
              variant === 'ghost',

            // Danger - red gradient for destructive actions
            'bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-lg shadow-red-500/30 hover:from-red-400 hover:to-rose-400 hover:shadow-xl hover:shadow-red-500/40 focus-visible:ring-red-500 active:scale-[0.98]':
              variant === 'danger',

            // Success - green gradient
            'bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-lg shadow-emerald-500/30 hover:from-emerald-400 hover:to-green-400 hover:shadow-xl hover:shadow-emerald-500/40 focus-visible:ring-emerald-500 active:scale-[0.98]':
              variant === 'success',
          },
          // Sizes
          {
            'px-3 py-1.5 text-sm': size === 'sm',
            'px-4 py-2.5 text-sm': size === 'md',
            'px-6 py-3 text-base': size === 'lg',
            'px-8 py-4 text-lg': size === 'xl',
          },
          className
        )}
        {...props}
      >
        {/* Loading spinner */}
        {isLoading && (
          <svg
            className="h-4 w-4 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}

        {/* Left icon */}
        {!isLoading && leftIcon && (
          <span className="inline-flex shrink-0">{leftIcon}</span>
        )}

        {/* Button text */}
        <span className={cn(isLoading && 'opacity-0')}>{children}</span>

        {/* Right icon */}
        {!isLoading && rightIcon && (
          <span className="inline-flex shrink-0">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };
