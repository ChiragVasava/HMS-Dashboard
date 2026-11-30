'use client';

import React from 'react';
import { Users, CalendarCheck, Stethoscope, DollarSign } from 'lucide-react';
import SparklineChart from './SparklineChart';
import { DashboardSummary } from '@/lib/types';
import { isMockMode } from '@/lib/mockProvider';
import { mockSparklineData } from '@/lib/mockData';

interface KpiCardProps {
  label: string;
  value: string | number;
  change: number | null;
  iconColor: string;
  iconBg: string;
  sparklineColor: string;
  sparklineData: { v: number }[];
  sparklineId: string;
  icon: React.ElementType;
}

function KpiCardInner({
  label,
  value,
  change,
  iconColor,
  iconBg,
  sparklineColor,
  sparklineData,
  sparklineId,
  icon: Icon,
}: KpiCardProps) {
  const isPositive = change !== null && change >= 0;

  return (
    <div
      className="bg-white border border-[#E2E8F0] flex flex-col overflow-hidden"
      style={{
        borderRadius: '18px',
        boxShadow: '0px 4px 14px rgba(238,238,238,0.25)',
        flex: 1,
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between p-5 pb-3">
        <div className="flex items-start gap-3">
          {/* Icon circle */}
          <div
            className="flex items-center justify-center shrink-0"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50px',
              backgroundColor: iconBg,
            }}
          >
            <Icon size={20} color={iconColor} />
          </div>
          <div>
            <div
              className="text-[#334155]"
              style={{ fontSize: '14px', fontWeight: 400, lineHeight: '21px' }}
            >
              {label}
            </div>
            <div
              className="text-[#0F172A] font-bold mt-0.5"
              style={{ fontSize: '17.5px', lineHeight: '21px' }}
            >
              {value}
            </div>
          </div>
        </div>
        {/* Change badge */}
        <span
          title={change === null ? 'No previous-period baseline' : 'Change versus previous equal-length period'}
          className="inline-flex items-center px-2 rounded-[5px] text-xs font-medium shrink-0"
          style={{
            color: change === null ? '#475569' : isPositive ? '#09800F' : '#B71C1C',
            backgroundColor: change === null ? '#EEF2F7' : isPositive ? '#EEF9F1' : '#FBECEA',
            height: '20px',
            lineHeight: '18px',
            fontWeight: 500,
            fontSize: '12px',
          }}
        >
          {change === null ? 'New' : `${isPositive ? '+' : ''}${change}%`}
        </span>
      </div>

      {/* Sparkline */}
      <div className="mt-auto">
        <SparklineChart
          data={sparklineData}
          color={sparklineColor}
          gradientId={sparklineId}
        />
      </div>
    </div>
  );
}

interface KpiCardsRowProps {
  allPatients: number;
  appointments: number;
  totalDoctors: number;
  transactions: number;
  changes: DashboardSummary['changes'];
  trends?: DashboardSummary['trends'];
}

export default function KpiCardsRow({
  allPatients,
  appointments,
  totalDoctors,
  transactions,
  changes,
  trends,
}: KpiCardsRowProps) {
  const cards = [
    {
      label: 'All Patients',
      value: allPatients,
      change: changes.allPatients,
      iconColor: '#1F6DB2',
      iconBg: '#EBF2F9',
      sparklineColor: '#1F6DB2',
      sparklineData: (trends ?? (isMockMode() ? mockSparklineData : { allPatients: [], appointments: [], totalDoctors: [], transactions: [] })).allPatients,
      sparklineId: 'sparkline-patients',
      icon: Users,
    },
    {
      label: 'Appointments',
      value: appointments,
      change: changes.appointments,
      iconColor: '#E65100',
      iconBg: '#FEF0E6',
      sparklineColor: '#E65100',
      sparklineData: (trends ?? (isMockMode() ? mockSparklineData : { allPatients: [], appointments: [], totalDoctors: [], transactions: [] })).appointments,
      sparklineId: 'sparkline-appt',
      icon: CalendarCheck,
    },
    {
      label: 'Total Doctors',
      value: totalDoctors,
      change: changes.totalDoctors,
      iconColor: '#6A1B9A',
      iconBg: '#F1EBF7',
      sparklineColor: '#6A1B9A',
      sparklineData: (trends ?? (isMockMode() ? mockSparklineData : { allPatients: [], appointments: [], totalDoctors: [], transactions: [] })).totalDoctors,
      sparklineId: 'sparkline-doctors',
      icon: Stethoscope,
    },
    {
      label: 'Transactions',
      value: `$${transactions.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      change: changes.transactions,
      iconColor: '#CC25B0',
      iconBg: '#F9EAF7',
      sparklineColor: '#CC25B0',
      sparklineData: (trends ?? (isMockMode() ? mockSparklineData : { allPatients: [], appointments: [], totalDoctors: [], transactions: [] })).transactions,
      sparklineId: 'sparkline-transactions',
      icon: DollarSign,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
      {cards.map((card) => (
        <KpiCardInner key={card.label} {...card} />
      ))}
    </div>
  );
}
