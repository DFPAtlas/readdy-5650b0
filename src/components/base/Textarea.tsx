import { forwardRef, TextareaHTMLAttributes } from 'react';

interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
  label?: string;
  helpText?: string;
  error?: string;
  required?: boolean;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, helpText, error, required, className = '', id, disabled, ...props }, ref) => {
    const taId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        {label && (
          <label
            htmlFor={taId}
            className="text-sm font-medium text-foreground-800 flex items-center gap-1"
          >
            {label}
            {required && <span className="text-accent-500" aria-hidden="true">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={taId}
          disabled={disabled}
          required={required}
          aria-invalid={!!error}
          className={`w-full bg-background-50 border rounded-md text-sm text-foreground-900 placeholder:text-foreground-400 px-3 py-2.5 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 resize-vertical min-h-[100px] ${
            error
              ? 'border-accent-400 focus:ring-accent-300 focus:border-accent-500'
              : 'border-background-300 focus:ring-primary-300 focus:border-primary-400'
          } ${disabled ? 'opacity-50 cursor-not-allowed bg-background-100' : ''}`}
          {...props}
        />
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

Textarea.displayName = 'Textarea';

export default Textarea;