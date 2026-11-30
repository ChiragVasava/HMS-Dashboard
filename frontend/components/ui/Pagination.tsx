import React from 'react';

interface PaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, total, limit, onPageChange }: PaginationProps) {
  const totalPages = Math.ceil(total / limit);
  if (totalPages <= 1) return null;

  const pages = [...new Set([1, ...Array.from({ length: 3 }, (_, i) => page - 1 + i), totalPages])]
    .filter(p => p >= 1 && p <= totalPages).sort((a, b) => a - b);

  return (
    <div className="flex items-center gap-1">
      <button
        aria-label="Previous page"
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page === 1}
        className="w-8 h-8 rounded-[5px] border border-[#E2E8F0] text-[#334155] text-sm disabled:opacity-40 hover:bg-[#EEF2F7] transition-colors"
      >
        ‹
      </button>
      {pages.map((p, index) => (
        <React.Fragment key={p}>
        {index > 0 && p - pages[index - 1] > 1 && <span className="text-slate-500">…</span>}
        <button
          key={p}
          aria-label={`Page ${p}`}
          aria-current={p === page ? 'page' : undefined}
          onClick={() => onPageChange(p)}
          className={`w-8 h-8 rounded-[5px] text-sm transition-colors ${
            p === page
              ? 'bg-[#1F6DB2] text-white border border-[#1F6DB2]'
              : 'border border-[#E2E8F0] text-[#334155] hover:bg-[#EEF2F7]'
          }`}
        >
          {p}
        </button>
        </React.Fragment>
      ))}
      <button
        aria-label="Next page"
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page === totalPages}
        className="w-8 h-8 rounded-[5px] border border-[#E2E8F0] text-[#334155] text-sm disabled:opacity-40 hover:bg-[#EEF2F7] transition-colors"
      >
        ›
      </button>
    </div>
  );
}
