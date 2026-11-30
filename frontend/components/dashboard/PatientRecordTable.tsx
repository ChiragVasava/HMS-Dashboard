'use client';

import React from 'react';
import DashboardCard from '@/components/ui/DashboardCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { PatientRecord } from '@/lib/types';

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

const avatarColors = ['#1F6DB2', '#E65100', '#6A1B9A', '#00796B', '#CC25B0'];

interface PatientRecordTableProps {
  records: PatientRecord[];
}

export default function PatientRecordTable({ records }: PatientRecordTableProps) {
  return (
    <DashboardCard title="Patient Record" actionLabel="View All" noPadding>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-[#EEF2F7]">
              <th
                className="text-left px-5 py-3 text-[#051321] font-semibold"
                style={{ fontSize: '14px' }}
              >
                Patient Name
              </th>
              <th
                className="text-left px-3 py-3 text-[#051321] font-semibold"
                style={{ fontSize: '14px' }}
              >
                Diagnosis
              </th>
              <th
                className="text-left px-3 py-3 text-[#051321] font-semibold"
                style={{ fontSize: '14px' }}
              >
                Department
              </th>
              <th
                className="text-left px-3 py-3 text-[#051321] font-semibold"
                style={{ fontSize: '14px' }}
              >
                Last Visit
              </th>
            </tr>
          </thead>
          <tbody>
            {records.map((record, i) => (
              <tr
                key={record.id}
                className="border-t border-[#E2E8F0] hover:bg-[#EEF2F7]/50 transition-colors"
                style={{ height: '50px' }}
              >
                {/* Patient Name */}
                <td className="px-5 py-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="shrink-0 flex items-center justify-center rounded-[5px] text-white text-xs font-semibold"
                      style={{
                        width: '24px',
                        height: '24px',
                        backgroundColor: avatarColors[i % avatarColors.length],
                        fontSize: '10px',
                      }}
                    >
                      {getInitials(record.patientName)}
                    </div>
                    <span
                      className="text-[#0F172A]"
                      style={{ fontSize: '14px', fontWeight: 500 }}
                    >
                      {record.patientName}
                    </span>
                  </div>
                </td>
                {/* Diagnosis (Gender in data model) */}
                <td
                  className="px-3 py-2 text-[#334155]"
                  style={{ fontSize: '13px' }}
                >
                  {record.gender}
                </td>
                {/* Department badge */}
                <td className="px-3 py-2">
                  <StatusBadge status={record.department} />
                </td>
                {/* Last visit */}
                <td
                  className="px-3 py-2 text-[#475569]"
                  style={{ fontSize: '13px' }}
                >
                  {record.lastVisit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardCard>
  );
}
