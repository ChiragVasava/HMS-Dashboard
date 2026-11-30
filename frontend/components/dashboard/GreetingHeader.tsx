'use client';

import React from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import DateRangePicker from './DateRangePicker';

interface GreetingHeaderProps {
  visitCount?: number;
}

export default function GreetingHeader({ visitCount = 0 }: GreetingHeaderProps) {
  const { user } = useAuth();
  return (
    <div className="flex flex-wrap gap-4 items-center justify-between" style={{ minHeight: '49px' }}>
      <div>
        <h1
          className="text-[#0F172A] font-bold"
          style={{ fontSize: '20px', lineHeight: '24px' }}
        >
          Welcome, {user?.name ?? 'Admin'}
        </h1>
        <p
          className="text-[#475569]"
          style={{ fontSize: '14px', lineHeight: '21px', fontWeight: 400 }}
        >
          {visitCount} appointments in the selected period · UTC
        </p>
      </div>
      <DateRangePicker />
    </div>
  );
}
