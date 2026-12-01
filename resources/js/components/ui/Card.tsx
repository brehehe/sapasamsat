import React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
}

export function Card({ className, hoverEffect = false, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-blue-100/90 transition-all',
        hoverEffect && 'hover:shadow-md hover:border-blue-200',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex items-center justify-between gap-3 pb-3 border-b border-zinc-100 mb-3', className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn('text-xs sm:text-sm font-bold text-zinc-900 flex items-center gap-2', className)} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn('text-xs text-zinc-500 font-medium', className)} {...props}>
      {children}
    </p>
  );
}

export function CardContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('space-y-3', className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('pt-3 border-t border-zinc-100 mt-3 flex items-center justify-between text-xs', className)} {...props}>
      {children}
    </div>
  );
}

// Specialized StatCard for KPI metrics consistent with Dashboard
export interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  badgeText?: string;
  badgeVariant?: 'blue' | 'emerald' | 'amber' | 'red' | 'purple';
  variant?: 'blue' | 'emerald' | 'amber' | 'red' | 'purple';
  className?: string;
}

const statVariants: Record<string, { bg: string; border: string; iconBg: string }> = {
  blue: {
    bg: 'bg-[#F6FAFF]',
    border: 'border-blue-100/90 hover:border-blue-300',
    iconBg: 'bg-blue-600 text-white shadow-blue-600/20',
  },
  emerald: {
    bg: 'bg-[#F4FBF7]',
    border: 'border-emerald-100/90 hover:border-emerald-300',
    iconBg: 'bg-emerald-600 text-white shadow-emerald-600/20',
  },
  amber: {
    bg: 'bg-[#FFFDF5]',
    border: 'border-amber-100/90 hover:border-amber-300',
    iconBg: 'bg-amber-500 text-white shadow-amber-500/20',
  },
  red: {
    bg: 'bg-[#FFF8F8]',
    border: 'border-red-100/90 hover:border-red-300',
    iconBg: 'bg-red-500 text-white shadow-red-500/20',
  },
  purple: {
    bg: 'bg-[#FAF7FF]',
    border: 'border-purple-100/90 hover:border-purple-300',
    iconBg: 'bg-purple-600 text-white shadow-purple-600/20',
  },
};

export function StatCard({
  title,
  value,
  icon,
  badgeText,
  badgeVariant = 'emerald',
  variant = 'blue',
  className,
}: StatCardProps) {
  const styles = statVariants[variant] || statVariants.blue;

  const badgeColors: Record<string, string> = {
    emerald: 'text-emerald-700 bg-emerald-50 border-emerald-200/60',
    blue: 'text-blue-700 bg-blue-50 border-blue-200/60',
    amber: 'text-amber-700 bg-amber-50 border-amber-200/60',
    red: 'text-red-700 bg-red-50 border-red-200/60',
    purple: 'text-purple-700 bg-purple-50 border-purple-200/60',
  };

  return (
    <div
      className={cn(
        'p-3 rounded-xl border transition-all flex flex-col justify-between shadow-xs',
        styles.bg,
        styles.border,
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[11px] font-semibold text-zinc-600 leading-tight">{title}</span>
        <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center shrink-0 shadow-xs', styles.iconBg)}>
          {icon}
        </div>
      </div>
      <div>
        <div className="text-lg sm:text-xl font-black text-[#002244] leading-tight mb-1">{value}</div>
        {badgeText && (
          <span
            className={cn(
              'inline-block text-[9.5px] font-bold border px-1.5 py-0.5 rounded-full whitespace-nowrap',
              badgeColors[badgeVariant]
            )}
          >
            {badgeText}
          </span>
        )}
      </div>
    </div>
  );
}
