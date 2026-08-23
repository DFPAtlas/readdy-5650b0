import { InputHTMLAttributes, forwardRef } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label: string;
  helpText?: string;
  error?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, helpText, error, className = '', id, disabled, ...props }, ref) => {
    const cbId = id || label.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className={`flex flex-col gap-0.5 ${className}`}>
        <label
          htmlFor={cbId}
          className={`inline-flex items-start gap-2.5 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <input
            ref={ref}
            id={cbId}
            type="checkbox"
            disabled={disabled}
            aria-invalid={!!error}
            className="mt-0.5 w-4 h-4 rounded border-background-300 text-primary-500 focus:ring-primary-400 focus:ring-offset-0 cursor-pointer"
            {...props}
          />
          <span className="text-sm text-foreground-800 select-none">{label}</span>
        </label>
        {helpText && !error && (
          <p className="text-xs text-foreground-500 ml-6.5">{helpText}</p>
        )}
        {error && (
          <p className="text-xs text-accent-600 flex items-center gap-1 ml-6.5" role="alert">
            <i className="ri-error-warning-line text-sm" aria-hidden="true"></i>
            {error}
          </p>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';

export default Checkbox;