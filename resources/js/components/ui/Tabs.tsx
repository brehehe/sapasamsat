import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
  variant?: 'pill' | 'underline';
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  className,
  variant = 'pill',
}: TabsProps) {
  if (variant === 'underline') {
    return (
      <div className={cn('border-b border-zinc-200 flex items-center gap-4 text-xs font-bold', className)}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={cn(
                'relative py-2.5 px-1 flex items-center gap-1.5 transition-colors cursor-pointer',
                isActive ? 'text-[#005AA3]' : 'text-zinc-500 hover:text-zinc-900'
              )}
            >
              {tab.icon && <span className="w-3.5 h-3.5 shrink-0">{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className={cn('px-1.5 py-0.2 rounded-full text-[10px]', isActive ? 'bg-blue-100 text-blue-900' : 'bg-zinc-100 text-zinc-600')}>
                  {tab.badge}
                </span>
              )}
              {isActive && (
                <motion.div
                  layoutId="active-underline"
                  className="absolute bottom-0 inset-x-0 h-0.5 bg-[#005AA3] rounded-full"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn('p-1 rounded-xl bg-blue-50/80 border border-blue-100/80 inline-flex items-center gap-1 text-xs select-none', className)}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer z-10',
              isActive ? 'text-white' : 'text-zinc-600 hover:text-zinc-900'
            )}
          >
            {isActive && (
              <motion.div
                layoutId="active-pill"
                className="absolute inset-0 bg-gradient-to-r from-[#005AA3] to-[#0074CC] rounded-lg shadow-xs -z-10"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              />
            )}
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span className={cn('px-1.5 py-0.2 rounded-full text-[10px] font-black', isActive ? 'bg-white/20 text-white' : 'bg-blue-100/80 text-blue-900')}>
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
