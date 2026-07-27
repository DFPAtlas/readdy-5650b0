import { InputHTMLAttributes, forwardRef } from 'react';

interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label: string;
  helpText?: string;
}

const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ label, helpText, className = '', id, disabled, ...props }, ref) => {
    const radioId = id || label.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className={`flex flex-col gap-0.5 ${className}`}>
        <label
          htmlFor={radioId}
          className={`inline-flex items-start gap-2.5 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <input
            ref={ref}
            id={radioId}
            type="radio"
            disabled={disabled}
            className="mt-0.5 w-4 h-4 border-background-300 text-primary-500 focus:ring-primary-400 focus:ring-offset-0 cursor-pointer"
            {...props}
          />
          <span className="text-sm text-foreground-800 select-none">{label}</span>
        </label>
        {helpText && (
          <p className="text-xs text-foreground-500 ml-6.5">{helpText}</p>
        )}
      </div>
    );
  }
);

Radio.displayName = 'Radio';

export default Radio;