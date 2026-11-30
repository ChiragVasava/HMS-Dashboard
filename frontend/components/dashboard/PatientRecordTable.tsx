'use client';

import React from 'react';
import DashboardCard from '@/components/ui/DashboardCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { PatientRecord } from '@/lib/types';

interface PatientRecordTableProps {
  records: PatientRecord[];
  onViewAll?: () => void;
}

export default function PatientRecordTable({ records, onViewAll }: PatientRecordTableProps) {
  return (
    <DashboardCard title="Patient Record" actionLabel="View All" onAction={onViewAll} noPadding className="h-full">
      <div className="p-5">
        <div className="border border-[#E2E8F0] rounded-[12px] overflow-hidden">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#EEF2F7]">
                <th className="text-left px-4 py-3 text-[#051321] font-semibold" style={{ fontSize: '13.5px' }}>
                  Patient Name
                </th>
                <th className="text-left px-4 py-3 text-[#051321] font-semibold" style={{ fontSize: '13.5px' }}>
                  Diagnosis
                </th>
                <th className="text-left px-4 py-3 text-[#051321] font-semibold" style={{ fontSize: '13.5px' }}>
                  Department
                </th>
                <th className="text-left px-4 py-3 text-[#051321] font-semibold" style={{ fontSize: '13.5px' }}>
                  Last Visit
                </th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr
                  key={record.id}
                  className="border-t border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors"
                  style={{ height: '48px' }}
                >
                  <td className="px-4 py-2.5 text-[#0F172A] font-medium" style={{ fontSize: '13.5px' }}>
                    {record.patientName}
                  </td>
                  {/* Diagnosis (Gender in data model) */}
                  <td className="px-4 py-2.5 text-[#334155]" style={{ fontSize: '13.5px' }}>
                    {record.gender}
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={record.department} />
                  </td>
                  <td className="px-4 py-2.5 text-[#475569]" style={{ fontSize: '13.5px' }}>
                    {record.lastVisit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardCard>
  );
}
