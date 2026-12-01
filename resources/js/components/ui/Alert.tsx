import React from 'react';
import { cn } from '@/lib/utils';
import { Info, AlertTriangle, CheckCircle2, AlertCircle, X } from 'lucide-react';

export type AlertVariant = 'info' | 'warning' | 'success' | 'error';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
  icon?: React.ReactNode;
  onClose?: () => void;
}

const variantStyles: Record<
  AlertVariant,
  { container: string; iconColor: string; defaultIcon: React.ReactNode }
> = {
  info: {
    container: 'bg-blue-50/90 border-blue-200/90 text-blue-950',
    iconColor: 'text-[#005AA3]',
    defaultIcon: <Info className="w-4 h-4 shrink-0" />,
  },
  warning: {
    container: 'bg-amber-50/90 border-amber-200/90 text-amber-950',
    iconColor: 'text-amber-600',
    defaultIcon: <AlertTriangle className="w-4 h-4 shrink-0" />,
  },
  success: {
    container: 'bg-emerald-50/90 border-emerald-200/90 text-emerald-950',
    iconColor: 'text-emerald-600',
    defaultIcon: <CheckCircle2 className="w-4 h-4 shrink-0" />,
  },
  error: {
    container: 'bg-red-50/90 border-red-200/90 text-red-950',
    iconColor: 'text-red-600',
    defaultIcon: <AlertCircle className="w-4 h-4 shrink-0" />,
  },
};

export function Alert({
  className,
  variant = 'info',
  title,
  icon,
  onClose,
  children,
  ...props
}: AlertProps) {
  const styles = variantStyles[variant];

  return (
    <div
      role="alert"
      className={cn(
        'p-3.5 sm:p-4 rounded-2xl border flex items-start gap-3 text-xs leading-relaxed transition-all shadow-2xs',
        styles.container,
        className
      )}
      {...props}
    >
      <div className={cn('mt-0.5 shrink-0', styles.iconColor)}>
        {icon || styles.defaultIcon}
      </div>
      <div className="flex-1 min-w-0 space-y-0.5">
        {title && <h5 className="font-bold text-xs leading-snug">{title}</h5>}
        <div className="opacity-90">{children}</div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-black/5 transition-colors cursor-pointer shrink-0"
          aria-label="Tutup notifikasi"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
