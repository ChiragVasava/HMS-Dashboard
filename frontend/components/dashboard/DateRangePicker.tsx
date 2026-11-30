'use client';

import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { useDateRange } from '@/lib/context/DateRangeContext';

export default function DateRangePicker() {
  const { dateRange, setDateRange } = useDateRange();
  const [open, setOpen] = useState(false);
  const [localFrom, setLocalFrom] = useState(format(dateRange.from, 'yyyy-MM-dd'));
  const [localTo, setLocalTo] = useState(format(dateRange.to, 'yyyy-MM-dd'));

  const label = `${format(dateRange.from, 'd MMM yyyy')} - ${format(dateRange.to, 'd MMM yyyy')}`;

  function apply() {
    setDateRange({ from: new Date(localFrom), to: new Date(localTo) });
    setOpen(false);
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 border border-[#E2E8F0] rounded-[5px] bg-white px-4 hover:bg-[#EEF2F7] transition-colors"
        style={{ width: '231px', height: '38px' }}
      >
        <Calendar size={16} className="text-[#1F6DB2] shrink-0" />
        <span className="text-[#334155] text-sm truncate" style={{ fontSize: '14px' }}>
          {label}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 bg-white border border-[#E2E8F0] rounded-[12px] p-4 shadow-lg z-50 w-72">
          <div className="space-y-3">
            <div>
              <label className="text-xs text-[#475569] mb-1 block">From</label>
              <input
                type="date"
                value={localFrom}
                onChange={(e) => setLocalFrom(e.target.value)}
                className="w-full border border-[#E2E8F0] rounded-[5px] px-3 py-1.5 text-sm text-[#0F172A] outline-none focus:border-[#1F6DB2]"
              />
            </div>
            <div>
              <label className="text-xs text-[#475569] mb-1 block">To</label>
              <input
                type="date"
                value={localTo}
                onChange={(e) => setLocalTo(e.target.value)}
                className="w-full border border-[#E2E8F0] rounded-[5px] px-3 py-1.5 text-sm text-[#0F172A] outline-none focus:border-[#1F6DB2]"
              />
            </div>
            <button
              onClick={apply}
              className="w-full bg-[#1F6DB2] text-white rounded-[5px] py-2 text-sm font-semibold hover:bg-[#155fa0] transition-colors"
            >
              Apply
            </button>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
      )}
    </div>
  );
}
