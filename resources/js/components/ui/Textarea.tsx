import React from 'react';
import { cn } from '@/lib/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, rows = 3, disabled, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        rows={rows}
        disabled={disabled}
        className={cn(
          'w-full py-2.5 px-3.5 text-xs rounded-xl border font-medium transition-all select-text',
          'bg-zinc-50/50 hover:bg-white focus:bg-white text-zinc-900 placeholder:text-zinc-400',
          'focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 leading-relaxed resize-y',
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200 bg-red-50/20'
            : 'border-zinc-200 hover:border-zinc-300',
          disabled && 'bg-zinc-100/80 text-zinc-400 cursor-not-allowed border-zinc-200',
          className
        )}
        {...props}
      />
    );
  }
);

Textarea.displayName = 'Textarea';
