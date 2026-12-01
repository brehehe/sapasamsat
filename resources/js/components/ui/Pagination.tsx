import React from 'react';
import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface PaginationLinkItem {
  url: string | null;
  label: string;
  active: boolean;
}

export interface PaginationProps {
  currentPage?: number;
  lastPage?: number;
  totalPages?: number;
  total?: number;
  links?: PaginationLinkItem[];
  onPageChange?: (page: number) => void;
  from?: number;
  to?: number;
  className?: string;
}

export function Pagination({
  currentPage = 1,
  lastPage,
  totalPages,
  total,
  links,
  onPageChange,
  from,
  to,
  className,
}: PaginationProps) {
  const maxPage = totalPages ?? lastPage ?? 1;
  if (maxPage <= 1) return null;

  const hasLinks = Array.isArray(links) && links.length > 0;

  return (
    <div
      className={cn(
        'p-3.5 sm:p-4 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-600 bg-white',
        className
      )}
    >
      <div className="text-[11px] sm:text-xs">
        Menampilkan {from && to ? (
          <>
            <strong>{from}</strong> sampai <strong>{to}</strong>
            {total != null && <> dari Total <strong>{total}</strong> data</>}
          </>
        ) : (
          <>
            halaman <strong>{currentPage}</strong> dari <strong>{maxPage}</strong>
            {total != null && <> (Total <strong>{total}</strong> data)</>}
          </>
        )}
      </div>

      <nav className="flex items-center gap-1 select-none flex-wrap" aria-label="Navigasi Halaman">
        {hasLinks ? (
          links!.map((link, idx) => {
            // Normalize symbols from Laravel pagination
            const isPrev = link.label.includes('Previous') || link.label.includes('&laquo;');
            const isNext = link.label.includes('Next') || link.label.includes('&raquo;');

            const labelContent = isPrev ? (
              <span className="flex items-center gap-1">
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sebelumnya</span>
              </span>
            ) : isNext ? (
              <span className="flex items-center gap-1">
                <span className="hidden sm:inline">Berikutnya</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            ) : (
              link.label
            );

            if (!link.url) {
              return (
                <span
                  key={idx}
                  className="px-2.5 py-1.5 rounded-lg border border-zinc-200 text-zinc-300 text-xs cursor-not-allowed select-none bg-zinc-50"
                >
                  {labelContent}
                </span>
              );
            }

            return (
              <Link
                key={idx}
                href={link.url}
                preserveState
                preserveScroll
                className={cn(
                  'px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all',
                  link.active
                    ? 'bg-gradient-to-r from-[#005AA3] to-[#0074CC] text-white border-blue-600 shadow-xs'
                    : 'bg-white border-zinc-200 hover:border-blue-300 text-zinc-700 hover:bg-blue-50/50'
                )}
              >
                {labelContent}
              </Link>
            );
          })
        ) : (
          <>
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onPageChange?.(currentPage - 1)}
              className="px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-50/50 flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sebelumnya</span>
            </button>

            {Array.from({ length: maxPage }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange?.(page)}
                className={cn(
                  'px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all',
                  page === currentPage
                    ? 'bg-gradient-to-r from-[#005AA3] to-[#0074CC] text-white border-blue-600 shadow-xs'
                    : 'bg-white border-zinc-200 hover:border-blue-300 text-zinc-700 hover:bg-blue-50/50'
                )}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              disabled={currentPage >= maxPage}
              onClick={() => onPageChange?.(currentPage + 1)}
              className="px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-50/50 flex items-center gap-1"
            >
              <span className="hidden sm:inline">Berikutnya</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </nav>
    </div>
  );
}
