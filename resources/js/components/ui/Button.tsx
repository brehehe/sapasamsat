import React from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'success';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-[#005AA3] via-[#0074CC] to-[#0284C7] hover:from-[#004B87] hover:to-[#0060B2] text-white shadow-xs hover:shadow-sm focus-visible:ring-[#0074CC] border border-blue-600/30',
  secondary:
    'bg-blue-50/90 hover:bg-blue-100 text-[#003875] border border-blue-200/90 shadow-2xs focus-visible:ring-blue-400',
  outline:
    'bg-white hover:bg-zinc-50 text-zinc-700 border border-zinc-200 hover:border-zinc-300 shadow-2xs focus-visible:ring-blue-400',
  danger:
    'bg-red-600 hover:bg-red-700 text-white shadow-xs focus-visible:ring-red-500 border border-red-700/30',
  success:
    'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs focus-visible:ring-emerald-500 border border-emerald-700/30',
  ghost:
    'bg-transparent hover:bg-blue-50/70 text-zinc-700 hover:text-[#003875] focus-visible:ring-blue-400',
};

const sizeStyles: Record<ButtonSize, string> = {
  xs: 'py-1 px-2.5 text-[10.5px] rounded-lg gap-1',
  sm: 'py-1.5 px-3 text-xs rounded-xl gap-1.5',
  md: 'py-2 px-4 text-xs font-bold rounded-xl gap-2',
  lg: 'py-2.5 px-5 text-sm font-bold rounded-2xl gap-2.5',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={isDisabled}
        whileTap={isDisabled ? undefined : { scale: 0.98 }}
        whileHover={isDisabled ? undefined : { y: -0.5 }}
        transition={{ duration: 0.15 }}
        className={cn(
          'inline-flex items-center justify-center whitespace-nowrap font-bold tracking-normal transition-colors select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
          variantStyles[variant],
          sizeStyles[size],
          isDisabled && 'opacity-60 cursor-not-allowed hover:transform-none pointer-events-none',
          className
        )}
        {...(props as HTMLMotionProps<'button'>)}
      >
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="inline-flex items-center shrink-0">{leftIcon}</span>
        )}
        {children && <span className="inline-flex items-center gap-1.5">{children}</span>}
        {!isLoading && rightIcon && <span className="inline-flex items-center shrink-0">{rightIcon}</span>}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';
