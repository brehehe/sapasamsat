import React from 'react';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode;
  description?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, description, checked, disabled, onChange, id, ...props }, ref) => {
    const inputId = id || React.useId();

    return (
      <div className="flex items-start gap-2.5 select-none">
        <div className="relative flex items-center justify-center mt-0.5">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            checked={checked}
            onChange={onChange}
            disabled={disabled}
            className="peer sr-only"
            {...props}
          />
          <div
            onClick={() => {
              if (!disabled && onChange) {
                const event = {
                  target: { checked: !checked },
                } as React.ChangeEvent<HTMLInputElement>;
                onChange(event);
              }
            }}
            className={cn(
              'w-4 h-4 rounded-md border transition-all cursor-pointer flex items-center justify-center',
              checked
                ? 'bg-blue-600 border-blue-600 text-white shadow-2xs'
                : 'bg-white border-zinc-300 hover:border-blue-400',
              disabled && 'opacity-50 cursor-not-allowed bg-zinc-100',
              className
            )}
          >
            {checked && <Check className="w-3 h-3 stroke-[3]" />}
          </div>
        </div>
        {(label || description) && (
          <label htmlFor={inputId} className="cursor-pointer">
            {label && <div className="text-xs font-semibold text-zinc-800">{label}</div>}
            {description && <div className="text-[11px] text-zinc-500">{description}</div>}
          </label>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';
