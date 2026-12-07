import React from 'react';
import { cn } from '@/lib/utils';
import { Inbox } from 'lucide-react';

export function TableContainer({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'bg-white rounded-2xl border border-blue-100/90 shadow-xs overflow-hidden',
        className
      )}
      {...props}
    >
      <div className="overflow-x-auto w-full">{children}</div>
    </div>
  );
}

export function Table({
  className,
  children,
  ...props
}: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <table
      className={cn('w-full text-left border-collapse text-xs select-text', className)}
      {...props}
    >
      {children}
    </table>
  );
}

export function TableHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={cn(
        'bg-zinc-50/80 border-b border-zinc-200/90 text-zinc-500 font-bold uppercase tracking-wider text-[10.5px]',
        className
      )}
      {...props}
    >
      {children}
    </thead>
  );
}

export function TableBody({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody className={cn('divide-y divide-zinc-100 text-zinc-800', className)} {...props}>
      {children}
    </tbody>
  );
}

export function TableRow({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn('hover:bg-blue-50/40 transition-colors group', className)}
      {...props}
    >
      {children}
    </tr>
  );
}

export function TableHead({
  className,
  children,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th className={cn('py-3 px-4 font-bold select-none whitespace-nowrap', className)} {...props}>
      {children}
    </th>
  );
}

export function TableCell({
  className,
  children,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn('py-3.5 px-4 text-xs align-middle whitespace-nowrap', className)} {...props}>
      {children}
    </td>
  );
}

export interface TableEmptyProps {
  colSpan?: number;
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export function TableEmpty({
  colSpan = 8,
  icon,
  title = 'Tidak ada data ditemukan',
  description = 'Coba sesuaikan kata kunci pencarian atau ubah kriteria filter.',
  action,
}: TableEmptyProps) {
  return (
    <tr>
      <td colSpan={colSpan} className="py-12 px-4 text-center">
        <div className="max-w-xs mx-auto text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-2xs">
            {icon || <Inbox className="w-6 h-6 text-blue-600" />}
          </div>
          <p className="font-bold text-sm text-zinc-800">{title}</p>
          <p className="text-xs text-zinc-500 leading-relaxed">{description}</p>
          {action && <div className="pt-2">{action}</div>}
        </div>
      </td>
    </tr>
  );
}
