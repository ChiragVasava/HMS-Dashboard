'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { DateRange } from '@/lib/types';
import { subDays } from 'date-fns';

interface DateRangeContextType {
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
}

// Stable initial value that doesn't call new Date() during prerender
const PLACEHOLDER_DATE = new Date(2000, 0, 1);

const DateRangeContext = createContext<DateRangeContextType | undefined>(undefined);

export function DateRangeProvider({ children }: { children: React.ReactNode }) {
  const [dateRange, setDateRange] = useState<DateRange>({
    from: PLACEHOLDER_DATE,
    to: PLACEHOLDER_DATE,
  });

  // Hydrate the actual date range on the client only — avoids Next.js prerender error
  useEffect(() => {
    const today = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00');
    setDateRange({ from: subDays(today, 6), to: today });
  }, []);

  return (
    <DateRangeContext.Provider value={{ dateRange, setDateRange }}>
      {children}
    </DateRangeContext.Provider>
  );
}

export function useDateRange(): DateRangeContextType {
  const ctx = useContext(DateRangeContext);
  if (!ctx) throw new Error('useDateRange must be used within DateRangeProvider');
  return ctx;
}
