import React from 'react';
import { cn } from '@/lib/utils';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';

export type BadgeVariant =
  | 'blue'
  | 'emerald'
  | 'amber'
  | 'red'
  | 'purple'
  | 'indigo'
  | 'zinc'
  | 'navy'
  | 'success'
  | 'warning'
  | 'danger'
  | 'error'
  | 'neutral'
  | 'info'
  | 'primary'
  | 'secondary'
  | 'default';

export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant | string;
  size?: BadgeSize;
  dot?: boolean;
}

const variantStyles: Record<string, { container: string; dot: string }> = {
  blue: {
    container: 'bg-blue-50 text-blue-800 border-blue-200/80',
    dot: 'bg-blue-600',
  },
  info: {
    container: 'bg-blue-50 text-blue-800 border-blue-200/80',
    dot: 'bg-blue-600',
  },
  primary: {
    container: 'bg-blue-50 text-blue-800 border-blue-200/80',
    dot: 'bg-blue-600',
  },
  default: {
    container: 'bg-blue-50 text-blue-800 border-blue-200/80',
    dot: 'bg-blue-600',
  },
  emerald: {
    container: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
    dot: 'bg-emerald-600',
  },
  success: {
    container: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
    dot: 'bg-emerald-600',
  },
  amber: {
    container: 'bg-amber-50 text-amber-900 border-amber-200/80',
    dot: 'bg-amber-500',
  },
  warning: {
    container: 'bg-amber-50 text-amber-900 border-amber-200/80',
    dot: 'bg-amber-500',
  },
  red: {
    container: 'bg-red-50 text-red-800 border-red-200/80',
    dot: 'bg-red-600',
  },
  danger: {
    container: 'bg-red-50 text-red-800 border-red-200/80',
    dot: 'bg-red-600',
  },
  error: {
    container: 'bg-red-50 text-red-800 border-red-200/80',
    dot: 'bg-red-600',
  },
  purple: {
    container: 'bg-purple-50 text-purple-800 border-purple-200/80',
    dot: 'bg-purple-600',
  },
  indigo: {
    container: 'bg-indigo-50 text-indigo-800 border-indigo-200/80',
    dot: 'bg-indigo-600',
  },
  navy: {
    container: 'bg-[#001D4A] text-white border-blue-900',
    dot: 'bg-cyan-400',
  },
  zinc: {
    container: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    dot: 'bg-zinc-400',
  },
  neutral: {
    container: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    dot: 'bg-zinc-400',
  },
  secondary: {
    container: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    dot: 'bg-zinc-400',
  },
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'text-[9.5px] px-2 py-0.5 rounded-md font-bold',
  md: 'text-[11px] px-2.5 py-1 rounded-full font-semibold',
};

export function Badge({
  className,
  variant = 'blue',
  size = 'md',
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const styles = variantStyles[variant] ?? variantStyles.blue;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 border whitespace-nowrap leading-none select-none',
        styles.container,
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', styles.dot)} />}
      <span>{children}</span>
    </span>
  );
}

// 1. TICKET STATUS BADGE
export function TicketStatusBadge({ status }: { status: string }) {
  const norm = (status || '').toLowerCase();
  switch (norm) {
    case 'submitted':
    case 'open':
      return (
        <Badge variant="blue" size="md" dot>
          {norm === 'open' ? 'Buka (Open)' : 'Menunggu Verifikasi'}
        </Badge>
      );
    case 'verified':
      return (
        <Badge variant="indigo" size="md" dot>
          Terverifikasi
        </Badge>
      );
    case 'assigned':
      return (
        <Badge variant="purple" size="md" dot>
          Ditugaskan
        </Badge>
      );
    case 'in_progress':
      return (
        <Badge variant="amber" size="md" dot>
          Diproses
        </Badge>
      );
    case 'pending':
      return (
        <Badge variant="purple" size="md" dot>
          Tertunda (Pending)
        </Badge>
      );
    case 'resolved':
      return (
        <Badge variant="emerald" size="md" dot>
          Selesai (Resolved)
        </Badge>
      );
    case 'closed':
      return (
        <Badge variant="zinc" size="md">
          Ditutup (Closed)
        </Badge>
      );
    case 'cancelled':
      return (
        <Badge variant="red" size="md">
          Dibatalkan
        </Badge>
      );
    default:
      return (
        <Badge variant="zinc" size="md">
          {status}
        </Badge>
      );
  }
}

// 2. PRIORITY BADGE
export function PriorityBadge({ priority }: { priority: string }) {
  const norm = (priority || '').toLowerCase();
  switch (norm) {
    case 'urgent':
      return (
        <Badge variant="red" size="sm">
          GENTING
        </Badge>
      );
    case 'high':
      return (
        <Badge variant="amber" size="sm">
          TINGGI
        </Badge>
      );
    case 'medium':
    case 'normal':
      return (
        <Badge variant="blue" size="sm">
          {norm === 'normal' ? 'NORMAL' : 'SEDANG'}
        </Badge>
      );
    case 'low':
    default:
      return (
        <Badge variant="zinc" size="sm">
          RENDAH
        </Badge>
      );
  }
}

// 3. SLA OVERDUE BADGE
export function SlaBadge({ isOverdue }: { isOverdue: boolean }) {
  if (isOverdue) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded-md">
        <AlertTriangle className="w-3 h-3 text-red-600" />
        <span>Overdue SLA</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md">
      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
      <span>SLA Tepat</span>
    </span>
  );
}
