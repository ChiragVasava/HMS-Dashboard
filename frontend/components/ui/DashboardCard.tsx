import React from 'react';

interface DashboardCardProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  children: React.ReactNode;
  className?: string;
  headerExtra?: React.ReactNode;
  noPadding?: boolean;
}

export default function DashboardCard({
  title,
  actionLabel,
  onAction,
  children,
  className = '',
  headerExtra,
  noPadding,
}: DashboardCardProps) {
  return (
    <div
      className={`bg-white border border-[#E2E8F0] flex flex-col ${className}`}
      style={{
        borderRadius: '18px',
        boxShadow: '0px 4px 14px rgba(238,238,238,0.25)',
      }}
    >
      {/* Card Header */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0]"
        style={{
          padding: '16px 20px',
          borderTopLeftRadius: '18px',
          borderTopRightRadius: '18px',
        }}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <span
            className="text-[#0F172A] font-bold"
            style={{ fontSize: '17.5px', lineHeight: '21px' }}
          >
            {title}
          </span>
          {headerExtra}
        </div>
        {actionLabel && (
          <button
            onClick={onAction}
            className="shrink-0 text-[#1F6DB2] border border-[#E2E8F0] rounded-[8px] px-3 hover:bg-[#EEF2F7] transition-colors"
            style={{ fontSize: '12px', fontWeight: 600, lineHeight: '18px', height: '28px' }}
          >
            {actionLabel}
          </button>
        )}
      </div>

      {/* Card Body */}
      <div className={`flex-1 ${noPadding ? '' : 'p-5'}`}>
        {children}
      </div>
    </div>
  );
}
