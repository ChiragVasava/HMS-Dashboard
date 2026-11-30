'use client';

import React, { useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';
import { format, subDays, isAfter, differenceInCalendarDays } from 'date-fns';
import { useDateRange } from '@/lib/context/DateRangeContext';

export default function DateRangePicker() {
  const { dateRange, setDateRange } = useDateRange();
  const [open, setOpen] = useState(false);
  const [localFrom, setLocalFrom] = useState(format(dateRange.from, 'yyyy-MM-dd'));
  const [localTo, setLocalTo] = useState(format(dateRange.to, 'yyyy-MM-dd'));
  const [error, setError] = useState<string | null>(null);

  // Keep local inputs synced when context hydrates on client
  useEffect(() => {
    setLocalFrom(format(dateRange.from, 'yyyy-MM-dd'));
    setLocalTo(format(dateRange.to, 'yyyy-MM-dd'));
  }, [dateRange]);

  const label = `${format(dateRange.from, 'd MMM yyyy')} - ${format(dateRange.to, 'd MMM yyyy')}`;

  function apply() {
    setError(null);
    if (!localFrom || !localTo) {
      setError('Please select both start and end dates.');
      return;
    }
    const fromDate = new Date(`${localFrom}T00:00:00`);
    const toDate = new Date(`${localTo}T00:00:00`);
    if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) {
      setError('Invalid date selected.');
      return;
    }
    if (isAfter(fromDate, toDate)) {
      setError('Start date cannot be after end date.');
      return;
    }
    if (differenceInCalendarDays(toDate, fromDate) + 1 > 366) { setError('Select at most 366 days.'); return; }
    setDateRange({ from: fromDate, to: toDate });
    setOpen(false);
  }

  function applyPreset(days: number) {
    const today = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00');
    const from = subDays(today, days - 1);
    setDateRange({ from, to: today });
    setError(null);
    setOpen(false);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(!open);
        }}
        className="flex items-center gap-2 border border-[#E2E8F0] rounded-[5px] bg-white px-4 hover:bg-[#EEF2F7] transition-colors cursor-pointer"
        style={{ minWidth: '231px', height: '38px' }}
        aria-expanded={open}
        aria-label="Select date range"
      >
        <Calendar size={16} className="text-[#1F6DB2] shrink-0" />
        <span className="text-[#334155] text-sm truncate" style={{ fontSize: '13.5px' }}>
          {label}
        </span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1.5 bg-white border border-[#E2E8F0] rounded-[12px] p-4 shadow-lg z-50 w-72">
            {/* Quick presets */}
            <div className="flex gap-1.5 mb-3">
              {[
                { label: '7D', days: 7 },
                { label: '30D', days: 30 },
                { label: '60D', days: 60 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset.days)}
                  className="flex-1 py-1 rounded-[5px] border border-[#E2E8F0] text-xs font-medium text-[#334155] hover:bg-[#EEF2F7] cursor-pointer"
                >
                  Last {preset.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-[#475569] mb-1 block">From</label>
                <input
                  type="date"
                  aria-label="From"
                  value={localFrom}
                  onChange={(e) => setLocalFrom(e.target.value)}
                  className="w-full border border-[#E2E8F0] rounded-[5px] px-3 py-1.5 text-sm text-[#0F172A] outline-none focus:border-[#1F6DB2]"
                />
              </div>
              <div>
                <label className="text-xs text-[#475569] mb-1 block">To</label>
                <input
                  type="date"
                  aria-label="To"
                  value={localTo}
                  onChange={(e) => setLocalTo(e.target.value)}
                  className="w-full border border-[#E2E8F0] rounded-[5px] px-3 py-1.5 text-sm text-[#0F172A] outline-none focus:border-[#1F6DB2]"
                />
              </div>
              {error && (
                <p className="text-xs text-[#B71C1C] bg-[#FBECEA] px-2.5 py-1.5 rounded-[5px]">
                  {error}
                </p>
              )}
              <button
                type="button"
                onClick={apply}
                className="w-full bg-[#1F6DB2] text-white rounded-[5px] py-2 text-sm font-semibold hover:bg-[#155fa0] transition-colors cursor-pointer"
              >
                Apply
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
