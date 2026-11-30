'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts';
import DashboardCard from '@/components/ui/DashboardCard';
import { PatientStats } from '@/lib/types';

interface PatientStatisticsChartProps {
  data: PatientStats;
}

export default function PatientStatisticsChart({ data }: PatientStatisticsChartProps) {
  return (
    <DashboardCard
      title="Patients Statistics"
      actionLabel="View All"
      headerExtra={
        <div className="text-[#334155] ml-2" style={{ fontSize: '14px', fontWeight: 400 }}>
          Total No of Patients : <span className="font-semibold text-[#0F172A]">{data.totalPatients}</span>
        </div>
      }
    >
      {/* Legend */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-[#1F6DB2]" />
          <span className="text-[#334155]" style={{ fontSize: '13px' }}>New Patients</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-[#BCD3E8]" />
          <span className="text-[#334155]" style={{ fontSize: '13px' }}>Old Patients</span>
        </div>
      </div>

      <div style={{ height: '280px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data.daily}
            barSize={22}
            barGap={2}
            margin={{ top: 5, right: 5, bottom: 5, left: 5 }}
          >
            <CartesianGrid vertical={false} stroke="#E2E8F0" strokeDasharray="0" />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#475569', fontSize: 12 }}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 20, 40, 60, 80, 100]}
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
            <Bar dataKey="oldPatients" name="Old Patients" stackId="a" fill="#BCD3E8" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </DashboardCard>
  );
}
