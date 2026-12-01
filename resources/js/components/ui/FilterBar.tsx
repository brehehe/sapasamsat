import React from 'react';
import { cn } from '@/lib/utils';
import { Filter, RotateCcw } from 'lucide-react';
import { Button } from './Button';

export interface FilterBarProps extends React.FormHTMLAttributes<HTMLFormElement> {
  onReset?: () => void;
  isLoading?: boolean;
  filterButtonText?: string;
  showReset?: boolean;
}

export function FilterBar({
  className,
  children,
  onReset,
  isLoading = false,
  filterButtonText = 'Terapkan Filter',
  showReset = true,
  onSubmit,
  ...props
}: FilterBarProps) {
  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-blue-100/90 shadow-xs">
      <form onSubmit={onSubmit} className={cn('space-y-3', className)} {...props}>
        {/* Filter Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 sm:gap-3">
          {children}

          {/* Action Buttons */}
          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isLoading}
              leftIcon={<Filter className="w-3.5 h-3.5" />}
              className="flex-1 text-xs"
            >
              {filterButtonText}
            </Button>
            {showReset && onReset && (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={onReset}
                title="Reset Semua Filter"
                className="px-3"
              >
                <RotateCcw className="w-3.5 h-3.5 text-zinc-600" />
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
