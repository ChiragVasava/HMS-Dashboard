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

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page === 1}
        className="w-8 h-8 rounded-[5px] border border-[#E2E8F0] text-[#334155] text-sm disabled:opacity-40 hover:bg-[#EEF2F7] transition-colors"
      >
        ‹
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`w-8 h-8 rounded-[5px] text-sm transition-colors ${
            p === page
              ? 'bg-[#1F6DB2] text-white border border-[#1F6DB2]'
              : 'border border-[#E2E8F0] text-[#334155] hover:bg-[#EEF2F7]'
          }`}
        >
          {p}
        </button>
      ))}
      <button
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page === totalPages}
        className="w-8 h-8 rounded-[5px] border border-[#E2E8F0] text-[#334155] text-sm disabled:opacity-40 hover:bg-[#EEF2F7] transition-colors"
      >
        ›
      </button>
    </div>
  );
}
