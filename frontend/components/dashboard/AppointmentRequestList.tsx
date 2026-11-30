'use client';

import React from 'react';
import { Calendar, Clock, Check, X } from 'lucide-react';
import DashboardCard from '@/components/ui/DashboardCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { AppointmentRequest } from '@/lib/types';

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

const avatarColors = ['#1F6DB2', '#E65100', '#6A1B9A', '#00796B', '#CC25B0'];

interface AppointmentRequestListProps {
  requests: AppointmentRequest[];
}

export default function AppointmentRequestList({ requests }: AppointmentRequestListProps) {
  return (
    <DashboardCard title="Appointment Request" actionLabel="All Appointments" noPadding>
      <ul>
        {requests.map((req, i) => (
          <li
            key={req.id}
            className="flex items-center gap-3 px-5"
            style={{
              paddingTop: i === 0 ? '16px' : '12px',
              paddingBottom: '12px',
              borderBottom: i < requests.length - 1 ? '1px solid #E2E8F0' : 'none',
            }}
          >
            {/* Avatar */}
            <div
              className="shrink-0 flex items-center justify-center rounded-[5px] text-white text-sm font-semibold"
              style={{
                width: '40px',
                height: '40px',
                backgroundColor: avatarColors[i % avatarColors.length],
              }}
            >
              {getInitials(req.patientName)}
            </div>

            {/* Name */}
            <div className="flex-1 min-w-0">
              <div
                className="text-[#0F172A] font-semibold truncate"
                style={{ fontSize: '14px', lineHeight: '21px' }}
              >
                {req.patientName}
              </div>
              {/* Date & time */}
              <div className="flex items-center gap-2 mt-0.5">
                <Calendar size={12} className="text-[#475569] shrink-0" />
                <span className="text-[#475569]" style={{ fontSize: '13px' }}>{req.date}</span>
                <span className="text-[#E2E8F0]">|</span>
                <Clock size={12} className="text-[#475569] shrink-0" />
                <span className="text-[#475569]" style={{ fontSize: '13px' }}>{req.time}</span>
              </div>
            </div>

            {/* Department badge */}
            <StatusBadge status={req.department} className="shrink-0" />

            {/* Action buttons */}
            <div className="flex gap-2 shrink-0">
              <button
                className="w-8 h-8 rounded-[5px] bg-[#EEF2F7] flex items-center justify-center hover:bg-[#FBECEA] transition-colors"
                title="Reject"
              >
                <X size={14} className="text-[#B71C1C]" />
              </button>
              <button
                className="w-8 h-8 rounded-[5px] bg-[#EEF2F7] flex items-center justify-center hover:bg-[#EEF9F1] transition-colors"
                title="Approve"
              >
                <Check size={14} className="text-[#09800F]" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </DashboardCard>
  );
}
