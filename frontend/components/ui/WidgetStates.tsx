'use client';

import React from 'react';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import DashboardCard from './DashboardCard';

export function WidgetErrorState({
  title,
  message = 'Failed to load data.',
  onRetry,
}: {
  title: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <DashboardCard title={title} className="h-full">
      <div className="flex flex-col items-center justify-center py-10 text-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[#FBECEA] flex items-center justify-center">
          <AlertCircle size={20} className="text-[#B71C1C]" />
        </div>
        <div>
          <div className="text-[14px] font-semibold text-[#0F172A]">Unable to load {title}</div>
          <div className="text-[12.5px] text-[#475569] mt-0.5">{message}</div>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[#E2E8F0] text-[12px] font-semibold text-[#1F6DB2] hover:bg-[#EEF2F7] cursor-pointer"
          >
            <RefreshCw size={13} />
            Retry
          </button>
        )}
      </div>
    </DashboardCard>
  );
}

export function WidgetEmptyState({
  title,
  actionLabel,
  onAction,
  message = 'No records found for the selected period.',
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  message?: string;
}) {
  return (
    <DashboardCard title={title} actionLabel={actionLabel} onAction={onAction} className="h-full">
      <div className="flex flex-col items-center justify-center py-10 text-center gap-2">
        <div className="w-10 h-10 rounded-full bg-[#EEF2F7] flex items-center justify-center">
          <Inbox size={20} className="text-[#475569]" />
        </div>
        <div className="text-[13.5px] font-medium text-[#334155]">{message}</div>
      </div>
    </DashboardCard>
  );
}
