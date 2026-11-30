'use client';

import React from 'react';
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
        <select
          className="border border-[#E2E8F0] rounded-[6px] px-2.5 text-[#334155] bg-white outline-none cursor-pointer hover:bg-[#F8FAFC]"
          style={{ fontSize: '12.5px', height: '28px' }}
          value={statusFilter}
          onChange={(e) => onStatusFilter(e.target.value)}
        >
          {STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>{s === 'All' ? 'All Status' : s}</option>
          ))}
        </select>
      }
    >
      <div className="p-5">
        <div className="border border-[#E2E8F0] rounded-[12px] overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#EEF2F7]">
                <th className="text-left px-4 py-3 text-[#051321] font-semibold whitespace-nowrap" style={{ fontSize: '13.5px', width: '115px' }}>Patient ID</th>
                <th className="text-left px-4 py-3 text-[#051321] font-semibold whitespace-nowrap" style={{ fontSize: '13.5px', width: '190px' }}>Patient Name</th>
                <th className="text-left px-4 py-3 text-[#051321] font-semibold whitespace-nowrap" style={{ fontSize: '13.5px' }}>Session Type</th>
                <th className="text-left px-4 py-3 text-[#051321] font-semibold whitespace-nowrap" style={{ fontSize: '13.5px' }}>Doctor Name</th>
                <th className="text-left px-4 py-3 text-[#051321] font-semibold whitespace-nowrap" style={{ fontSize: '13.5px' }}>Status</th>
                <th className="text-left px-4 py-3 text-[#051321] font-semibold whitespace-nowrap" style={{ fontSize: '13.5px' }}>Date &amp; Time</th>
                <th className="w-12 px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appt, i) => (
                <tr
                  key={appt.id}
                  className="border-t border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors"
                  style={{ height: '50px' }}
                >
                  <td className="px-4 py-2.5 text-[#334155]" style={{ fontSize: '13.5px' }}>
                    {appt.patientId}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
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
                      <span className="text-[#0F172A] font-medium" style={{ fontSize: '13.5px' }}>
                        {appt.patientName}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-[#334155]" style={{ fontSize: '13.5px' }}>
                    {appt.sessionType}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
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
                      <span className="text-[#0F172A] font-medium" style={{ fontSize: '13.5px' }}>
                        {appt.doctorName}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={appt.status} />
                  </td>
                  <td className="px-4 py-2.5 text-[#475569]" style={{ fontSize: '13.5px' }}>
                    {appt.dateTime}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button className="w-7 h-7 rounded-[5px] inline-flex items-center justify-center hover:bg-[#EEF2F7] transition-colors cursor-pointer">
                      <MoreVertical size={15} className="text-[#334155]" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between pt-4">
          <span className="text-[#475569] text-sm">
            Showing {total === 0 ? 0 : Math.min((page - 1) * limit + 1, total)}–{Math.min(page * limit, total)} of {total}
          </span>
          <Pagination page={page} total={total} limit={limit} onPageChange={onPageChange} />
        </div>
      </div>
    </DashboardCard>
  );
}
