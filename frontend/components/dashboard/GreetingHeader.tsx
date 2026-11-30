'use client';

import React from 'react';
import DateRangePicker from './DateRangePicker';

interface GreetingHeaderProps {
  visitCount?: number;
}

export default function GreetingHeader({ visitCount = 10 }: GreetingHeaderProps) {
  return (
    <div className="flex items-center justify-between" style={{ height: '49px' }}>
      <div>
        <h1
          className="text-[#0F172A] font-bold"
          style={{ fontSize: '20px', lineHeight: '24px' }}
        >
          Welcome, Admin
        </h1>
        <p
          className="text-[#475569]"
          style={{ fontSize: '14px', lineHeight: '21px', fontWeight: 400 }}
        >
          Today you have {visitCount} visits,
        </p>
      </div>
      <DateRangePicker />
    </div>
  );
}
