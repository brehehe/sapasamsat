import React from 'react';
import { cn } from '@/lib/utils';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  role?: string;
  isOnline?: boolean;
}

const sizeClasses: Record<string, { container: string; text: string; onlineBadge: string }> = {
  sm: { container: 'w-7 h-7', text: 'text-[11px]', onlineBadge: 'w-2 h-2 -bottom-0.5 -right-0.5' },
  md: { container: 'w-8 h-8', text: 'text-xs', onlineBadge: 'w-2.5 h-2.5 -bottom-0.5 -right-0.5' },
  lg: { container: 'w-10 h-10', text: 'text-sm', onlineBadge: 'w-3 h-3 bottom-0 right-0' },
  xl: { container: 'w-12 h-12', text: 'text-base', onlineBadge: 'w-3.5 h-3.5 bottom-0 right-0' },
};

export function Avatar({
  name,
  src,
  size = 'md',
  isOnline = false,
  className,
  ...props
}: AvatarProps) {
  const styles = sizeClasses[size] || sizeClasses.md;
  const initial = (name.trim().charAt(0) || 'U').toUpperCase();

  return (
    <div className={cn('relative inline-flex shrink-0 select-none', className)} {...props}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={cn('rounded-full object-cover ring-2 ring-white/60 shadow-xs', styles.container)}
        />
      ) : (
        <div
          className={cn(
            'rounded-full bg-gradient-to-br from-[#004B87] via-[#0060B2] to-[#0074CC] text-white font-black flex items-center justify-center ring-2 ring-white/60 shadow-xs',
            styles.container,
            styles.text
          )}
        >
          {initial}
        </div>
      )}
      {isOnline && (
        <span
          className={cn(
            'absolute rounded-full bg-emerald-500 border-2 border-white shadow-2xs animate-pulse',
            styles.onlineBadge
          )}
          title="Online"
        />
      )}
    </div>
  );
}
