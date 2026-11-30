'use client';

import React, { useState } from 'react';
import { MoreVertical } from 'lucide-react';
import DashboardCard from '@/components/ui/DashboardCard';
import StatusBadge from '@/components/ui/StatusBadge';
import Pagination from '@/components/ui/Pagination';
import { Appointment, AppointmentStatus } from '@/lib/types';

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

const avatarBgColors = ['#1F6DB2', '#E65100', '#6A1B9A', '#00796B', '#CC25B0'];

const STATUS_FILTERS: (AppointmentStatus | 'All')[] = ['All', 'Inprogress', 'Completed'];

interface LatestAppointmentsTableProps {
  appointments: Appointment[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onStatusFilter: (status: string) => void;
  statusFilter: string;
}

export default function LatestAppointmentsTable({
  appointments,
  total,
  page,
  limit,
  onPageChange,
  onStatusFilter,
  statusFilter,
}: LatestAppointmentsTableProps) {
  return (
    <DashboardCard
      title="Latest Appointments"
      actionLabel="View All"
      noPadding
      headerExtra={
        <div className="ml-3">
          <select
            className="border border-[#E2E8F0] rounded-[5px] px-3 text-[#334155] bg-white outline-none cursor-pointer hover:bg-[#EEF2F7]"
            style={{ fontSize: '13px', height: '28px' }}
            value={statusFilter}
            onChange={(e) => onStatusFilter(e.target.value)}
          >
            {STATUS_FILTERS.map((s) => (
              <option key={s} value={s}>{s === 'All' ? 'All Status' : s}</option>
            ))}
          </select>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full" style={{ borderRadius: '12px' }}>
          <thead>
            <tr className="bg-[#EEF2F7] border-b border-[#E2E8F0]">
              <th className="text-left px-4 py-3 text-[#051321] font-semibold whitespace-nowrap" style={{ fontSize: '14px', width: '113px' }}>Patient ID</th>
              <th className="text-left px-4 py-3 text-[#051321] font-semibold whitespace-nowrap" style={{ fontSize: '14px', width: '187px' }}>Patient Name</th>
              <th className="text-left px-4 py-3 text-[#051321] font-semibold whitespace-nowrap" style={{ fontSize: '14px' }}>Session Type</th>
              <th className="text-left px-4 py-3 text-[#051321] font-semibold whitespace-nowrap" style={{ fontSize: '14px' }}>Doctor Name</th>
              <th className="text-left px-4 py-3 text-[#051321] font-semibold whitespace-nowrap" style={{ fontSize: '14px' }}>Status</th>
              <th className="text-left px-4 py-3 text-[#051321] font-semibold whitespace-nowrap" style={{ fontSize: '14px' }}>Date &amp; Time</th>
              <th className="text-left px-4 py-3 text-[#051321] font-semibold whitespace-nowrap" style={{ fontSize: '14px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appt, i) => (
              <tr
                key={appt.id}
                className="border-t border-[#E2E8F0] hover:bg-[#EEF2F7]/30 transition-colors"
                style={{ height: '50px' }}
              >
                {/* Patient ID */}
                <td className="px-4 py-2 text-[#334155]" style={{ fontSize: '13px' }}>
                  {appt.patientId}
                </td>
                {/* Patient Name */}
                <td className="px-4 py-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="shrink-0 flex items-center justify-center rounded-[5px] text-white font-semibold"
                      style={{
                        width: '24px',
                        height: '24px',
                        backgroundColor: avatarBgColors[i % avatarBgColors.length],
                        fontSize: '10px',
                      }}
                    >
                      {getInitials(appt.patientName)}
                    </div>
                    <span className="text-[#0F172A]" style={{ fontSize: '14px', fontWeight: 500 }}>
                      {appt.patientName}
                    </span>
                  </div>
                </td>
                {/* Session Type */}
                <td className="px-4 py-2 text-[#334155]" style={{ fontSize: '13px' }}>
                  {appt.sessionType}
                </td>
                {/* Doctor Name */}
                <td className="px-4 py-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="shrink-0 flex items-center justify-center rounded-[5px] text-white font-semibold"
                      style={{
                        width: '24px',
                        height: '24px',
                        backgroundColor: avatarBgColors[(i + 2) % avatarBgColors.length],
                        fontSize: '10px',
                      }}
                    >
                      {getInitials(appt.doctorName.replace('Dr. ', ''))}
                    </div>
                    <span className="text-[#0F172A]" style={{ fontSize: '14px', fontWeight: 500 }}>
                      {appt.doctorName}
                    </span>
                  </div>
                </td>
                {/* Status */}
                <td className="px-4 py-2">
                  <StatusBadge status={appt.status} />
                </td>
                {/* Date & Time */}
                <td className="px-4 py-2 text-[#475569]" style={{ fontSize: '13px' }}>
                  {appt.dateTime}
                </td>
                {/* Actions */}
                <td className="px-4 py-2">
                  <button className="w-8 h-8 rounded-[5px] bg-[#EEF2F7] flex items-center justify-center hover:bg-[#E2E8F0] transition-colors">
                    <MoreVertical size={14} className="text-[#334155]" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-[#E2E8F0]">
        <span className="text-[#475569] text-sm">
          Showing {Math.min((page - 1) * limit + 1, total)}–{Math.min(page * limit, total)} of {total}
        </span>
        <Pagination page={page} total={total} limit={limit} onPageChange={onPageChange} />
      </div>
    </DashboardCard>
  );
}
