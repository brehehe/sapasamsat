import React from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export interface FormFieldProps {
  label?: string;
  icon?: React.ReactNode;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}

export function FormField({
  label,
  icon,
  required,
  error,
  hint,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label className="block text-xs font-bold text-zinc-800 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            {icon && <span className="text-blue-700">{icon}</span>}
            <span>{label}</span>
            {required && <span className="text-red-500 font-black">*</span>}
          </span>
        </label>
      )}
      {children}
      {error ? (
        <p className="flex items-center gap-1 text-[11px] text-red-600 font-medium mt-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="text-[11px] text-zinc-500 mt-1">{hint}</p>
      ) : null}
    </div>
  );
}
