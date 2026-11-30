'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import DashboardCard from '@/components/ui/DashboardCard';
import { PatientStats } from '@/lib/types';

interface PatientStatisticsChartProps {
  data: PatientStats;
  onViewAll?: () => void;
}

export default function PatientStatisticsChart({ data, onViewAll }: PatientStatisticsChartProps) {
  return (
    <DashboardCard title="Patients Statistics" actionLabel="View All" onAction={onViewAll} className="h-full">
      {/* Subheader + Legend */}
      <div className="flex flex-wrap gap-3 items-center justify-between mb-5">
        <div className="text-[#0F172A] font-semibold" style={{ fontSize: '14px' }}>
          Total No of Patients : {data.totalPatients}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#1F6DB2] inline-block" />
            <span className="text-[#334155]" style={{ fontSize: '12.5px' }}>New Patients</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#BCD3E8] inline-block" />
            <span className="text-[#334155]" style={{ fontSize: '12.5px' }}>Old Patients</span>
          </div>
        </div>
      </div>

      <div style={{ height: '265px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data.daily}
            barSize={20}
            margin={{ top: 5, right: 8, bottom: 0, left: -18 }}
          >
            <CartesianGrid vertical={false} stroke="#E2E8F0" />
            <XAxis
              dataKey="date"
              tickFormatter={(value: string) => new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#475569', fontSize: 12 }}
              dy={6}
            />
            <YAxis
              allowDecimals={false}
              domain={[0, 'auto']}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#475569', fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: 'rgba(238,242,247,0.5)' }}
              contentStyle={{
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="newPatients" name="New Patients" stackId="a" fill="#1F6DB2" radius={[0, 0, 0, 0]} />
            <Bar dataKey="oldPatients" name="Old Patients" stackId="a" fill="#BCD3E8" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </DashboardCard>
  );
}
