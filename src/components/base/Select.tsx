import { forwardRef, SelectHTMLAttributes, ReactNode } from 'react';

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  helpText?: string;
  error?: string;
  required?: boolean;
  options?: { value: string; label: string; disabled?: boolean }[];
  children?: ReactNode;
  placeholder?: string;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      helpText,
      error,
      required,
      options = [],
      children,
      placeholder,
      className = '',
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        {label && (
          <label
            htmlFor={selectId}
            className="text-sm font-medium text-foreground-800 flex items-center gap-1"
          >
            {label}
            {required && <span className="text-accent-500" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            disabled={disabled}
            required={required}
            aria-invalid={!!error}
            className={`w-full bg-background-50 border rounded-md text-sm text-foreground-900 pl-3 pr-10 py-2.5 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 appearance-none ${
              error
                ? 'border-accent-400 focus:ring-accent-300 focus:border-accent-500'
                : 'border-background-300 focus:ring-primary-300 focus:border-primary-400'
            } ${disabled ? 'opacity-50 cursor-not-allowed bg-background-100' : 'cursor-pointer'}`}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.length > 0
              ? options.map((opt) => (
                  <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-400 pointer-events-none">
            <i className="ri-arrow-down-s-line text-base" aria-hidden="true"></i>
          </span>
        </div>
        {helpText && !error && (
          <p className="text-xs text-foreground-500">{helpText}</p>
        )}
        {error && (
          <p className="text-xs text-accent-600 flex items-center gap-1" role="alert">
            <i className="ri-error-warning-line text-sm" aria-hidden="true"></i>
            {error}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;