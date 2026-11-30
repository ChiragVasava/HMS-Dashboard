'use client';

import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import DashboardCard from '@/components/ui/DashboardCard';
import { TopDepartments } from '@/lib/types';

interface DepartmentDonutChartProps {
  data: TopDepartments;
  onAllDepartments?: () => void;
}

export default function DepartmentDonutChart({ data, onAllDepartments }: DepartmentDonutChartProps) {
  return (
    <DashboardCard title="Top Departments" actionLabel="All Departments" onAction={onAllDepartments} noPadding className="h-full">
      <div className="p-5 flex flex-col justify-between h-full gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Donut chart */}
          <div className="relative shrink-0" style={{ width: '185px', height: '185px' }}>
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
                  paddingAngle={3}
                  cornerRadius={4}
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                >
                  {data.departments.map((dept) => (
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
              <div className="text-[#475569] text-[12px] text-center leading-tight">Appointments</div>
              <div
                className="text-[#0F172A] font-bold text-center mt-0.5"
                style={{ fontSize: '24px', lineHeight: '28px' }}
              >
                {data.totalAppointments}
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-col justify-center gap-2.5 flex-1">
            {data.departments.map((dept) => (
              <div key={dept.name} title={`Paid revenue: ${(dept.revenue ?? 0).toFixed(2)}`} className="flex items-center gap-2.5">
                <div
                  className="shrink-0 rounded-full"
                  style={{ width: '9px', height: '9px', backgroundColor: dept.color }}
                />
                <span
                  className="text-[#334155]"
                  style={{ fontSize: '13.5px', lineHeight: '19px' }}
                >
                  {dept.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Summary row */}
        <div
          className="rounded-[8px] border border-[#E2E8F0] flex items-center"
          style={{ padding: '14px 20px' }}
        >
          <div className="flex-1 border-r border-[#E2E8F0] pr-5">
            <div
              className="text-[#0F172A] font-bold"
              style={{ fontSize: '16px', lineHeight: '20px' }}
            >
              ${data.revenueGenerated.toFixed(2)}
            </div>
            <div className="text-[#475569] text-[12.5px] mt-1">Paid revenue (USD)</div>
          </div>
          <div className="flex-1 pl-5">
            <div
              className="text-[#0F172A] font-bold"
              style={{ fontSize: '16px', lineHeight: '20px' }}
            >
              {data.totalAppointments}
            </div>
            <div className="text-[#475569] text-[12.5px] mt-1">Appointments in period</div>
          </div>
        </div>
      </div>
    </DashboardCard>
  );
}
