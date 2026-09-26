import { InputHTMLAttributes, forwardRef, useState, ReactNode } from 'react';

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  helpText?: string;
  error?: string;
  required?: boolean;
  leadingIcon?: string;
  trailingIcon?: string;
  trailingElement?: ReactNode;
  inputClassName?: string;
  inputSize?: 'sm' | 'md' | 'lg';
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helpText,
      error,
      required,
      leadingIcon,
      trailingIcon,
      trailingElement,
      className = '',
      inputClassName = '',
      inputSize = 'md',
      id,
      disabled,
      type = 'text',
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    const sizeClass = inputSize === 'sm' ? 'py-1.5 text-xs' : inputSize === 'lg' ? 'py-3 text-base' : 'py-2.5 text-sm';

    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-foreground-800 flex items-center gap-1"
          >
            {label}
            {required && (
              <span className="text-accent-500" aria-hidden="true">*</span>
            )}
            {required && <span className="sr-only">(required)</span>}
          </label>
        )}
        <div className="relative">
          {leadingIcon && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-400 pointer-events-none">
              <i className={`${leadingIcon} text-base`} aria-hidden="true"></i>
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            type={type}
            disabled={disabled}
            required={required}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${inputId}-error` : helpText ? `${inputId}-help` : undefined
            }
            className={`w-full bg-background-50 border rounded-md text-foreground-900 placeholder:text-foreground-400 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 ${
              error
                ? 'border-accent-400 focus:ring-accent-300 focus:border-accent-500'
                : 'border-background-300 focus:ring-primary-300 focus:border-primary-400'
            } ${
              disabled ? 'opacity-50 cursor-not-allowed bg-background-100' : ''
            } ${leadingIcon ? 'pl-10' : 'pl-3'} ${trailingIcon || trailingElement ? 'pr-10' : 'pr-3'} py-2.5 ${sizeClass} ${inputClassName}`}
            {...props}
          />
          {trailingIcon && !trailingElement && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-400 pointer-events-none">
              <i className={`${trailingIcon} text-base`} aria-hidden="true"></i>
            </span>
          )}
          {trailingElement && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2">
              {trailingElement}
            </span>
          )}
        </div>
        {helpText && !error && (
          <p id={`${inputId}-help`} className="text-xs text-foreground-500">
            {helpText}
          </p>
        )}
        {error && (
          <p id={`${inputId}-error`} className="text-xs text-accent-600 flex items-center gap-1" role="alert">
            <i className="ri-error-warning-line text-sm" aria-hidden="true"></i>
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;