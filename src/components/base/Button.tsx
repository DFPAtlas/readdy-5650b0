import { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leadingIcon?: string;
  trailingIcon?: string;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-primary-500 text-background-50 hover:bg-primary-600 focus-visible:ring-primary-400 border-transparent',
  secondary:
    'bg-secondary-500 text-background-50 hover:bg-secondary-600 focus-visible:ring-secondary-400 border-transparent',
  outline:
    'bg-transparent text-foreground-800 border-background-300 hover:bg-background-100 hover:border-background-400 focus-visible:ring-primary-400',
  text: 'bg-transparent text-foreground-700 hover:text-foreground-950 hover:bg-background-100 border-transparent focus-visible:ring-primary-400',
  ghost: 'bg-transparent text-foreground-700 hover:text-foreground-950 hover:bg-background-100 border-transparent focus-visible:ring-primary-400',
  danger:
    'bg-accent-600 text-background-50 hover:bg-accent-700 focus-visible:ring-accent-400 border-transparent',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-md',
  md: 'px-5 py-2.5 text-sm gap-2 rounded-md',
  lg: 'px-6 py-3 text-base gap-2.5 rounded-lg',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leadingIcon,
  trailingIcon,
  children,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      className={`inline-flex items-center justify-center font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer ${
        variantClasses[variant]
      } ${sizeClasses[size]} ${
        isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
      } ${className}`}
      disabled={isDisabled}
      {...props}
    >
      {loading && (
        <span className="inline-flex" aria-hidden="true">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </span>
      )}
      {!loading && leadingIcon && (
        <i className={`${leadingIcon} text-[1.1em]`} aria-hidden="true"></i>
      )}
      {children}
      {!loading && trailingIcon && (
        <i className={`${trailingIcon} text-[1.1em]`} aria-hidden="true"></i>
      )}
    </button>
  );
}