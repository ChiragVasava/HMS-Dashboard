'use client';

import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import DashboardCard from '@/components/ui/DashboardCard';
import { TopDepartments } from '@/lib/types';

interface DepartmentDonutChartProps {
  data: TopDepartments;
}

export default function DepartmentDonutChart({ data }: DepartmentDonutChartProps) {
  return (
    <DashboardCard title="Top Departments" actionLabel="All Departments" noPadding>
      <div className="p-5">
        <div className="flex gap-4">
          {/* Donut chart */}
          <div className="relative shrink-0" style={{ width: '180px', height: '180px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.departments}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={2}
                  startAngle={90}
                  endAngle={-270}
                >
                  {data.departments.map((dept, i) => (
                    <Cell key={dept.name} fill={dept.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="text-[#475569] text-[11px] text-center leading-tight">Appointments</div>
              <div
                className="text-[#0F172A] font-bold text-center"
                style={{ fontSize: '24.5px', lineHeight: '28px' }}
              >
                {data.totalAppointments.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-col justify-center gap-2 flex-1">
            {data.departments.map((dept) => (
              <div key={dept.name} className="flex items-center gap-2">
                <div
                  className="shrink-0 rounded-full"
                  style={{ width: '10px', height: '10px', backgroundColor: dept.color }}
                />
                <span
                  className="text-[#334155] flex-1"
                  style={{ fontSize: '13px', lineHeight: '19.5px' }}
                >
                  {dept.name}
                </span>
                <span
                  className="text-[#0F172A] font-semibold"
                  style={{ fontSize: '13px' }}
                >
                  {dept.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Summary row */}
      <div
        className="mx-5 mb-5 rounded-[5px] border border-[#E2E8F0] flex items-center"
        style={{ padding: '12px 20px' }}
      >
        <div className="flex-1 text-center border-r border-[#E2E8F0] pr-4">
          <div
            className="text-[#0F172A] font-bold"
            style={{ fontSize: '16.1px', lineHeight: '19.3px' }}
          >
            ${data.revenueGenerated.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[#475569] text-xs mt-0.5">Revenue Generated</div>
        </div>
        <div className="flex-1 text-center pl-4">
          <div
            className="text-[#0F172A] font-bold"
            style={{ fontSize: '16.1px', lineHeight: '19.3px' }}
          >
            {data.appointmentsLastMonth.toLocaleString()}+
          </div>
          <div className="text-[#475569] text-xs mt-0.5">Appointments last month</div>
        </div>
      </div>
    </DashboardCard>
  );
}
