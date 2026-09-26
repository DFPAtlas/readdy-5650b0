import { forwardRef } from 'react';

interface ToggleProps {
  label?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  helpText?: string;
  className?: string;
  id?: string;
}

const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(
  ({ label, checked, onChange, disabled, helpText, className = '', id }, ref) => {
    const toggleId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className={`flex flex-col gap-0.5 ${className}`}>
        <label
          htmlFor={toggleId}
          className={`inline-flex items-center gap-3 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <button
            ref={ref}
            id={toggleId}
            type="button"
            role="switch"
            aria-checked={checked}
            disabled={disabled}
            onClick={() => !disabled && onChange(!checked)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 ${
              checked ? 'bg-primary-500' : 'bg-background-300'
            } ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 rounded-full bg-background-50 shadow-sm transition-transform ${
                checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
              }`}
            />
          </button>
          {label && <span className="text-sm text-foreground-800 select-none">{label}</span>}
        </label>
        {helpText && (
          <p className="text-xs text-foreground-500 ml-12">{helpText}</p>
        )}
      </div>
    );
  }
);

Toggle.displayName = 'Toggle';

export default Toggle;