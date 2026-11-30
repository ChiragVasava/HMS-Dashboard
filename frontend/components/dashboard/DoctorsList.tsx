'use client';

import React from 'react';
import DashboardCard from '@/components/ui/DashboardCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { Doctor } from '@/lib/types';

function getInitials(name: string) {
  return name.replace('Dr. ', '').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

const avatarColors = ['#1F6DB2', '#E65100', '#6A1B9A', '#00796B', '#CC25B0'];

interface DoctorsListProps {
  doctors: Doctor[];
  onViewAll?: () => void;
}

export default function DoctorsList({ doctors, onViewAll }: DoctorsListProps) {
  return (
    <DashboardCard title="Doctors" actionLabel="View All" onAction={onViewAll} noPadding className="h-full">
      <ul className="max-h-[340px] overflow-y-auto" aria-label="Doctors with appointments in period; availability is current">
        {doctors.map((doc, i) => (
          <li
            key={doc.id}
            className="flex items-center gap-3 px-5"
            style={{
              paddingTop: i === 0 ? '16px' : '12px',
              paddingBottom: '12px',
              borderBottom: i < doctors.length - 1 ? '1px solid #E2E8F0' : 'none',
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
              {getInitials(doc.name)}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div
                className="text-[#0F172A] font-semibold truncate"
                style={{ fontSize: '14px', lineHeight: '21px' }}
              >
                {doc.name}
              </div>
              <div
                className="text-[#475569]"
                style={{ fontSize: '13px', lineHeight: '19.5px' }}
              >
                {doc.specialty}
              </div>
            </div>

            {/* Status */}
            <StatusBadge status={doc.status} className="shrink-0" />
          </li>
        ))}
      </ul>
    </DashboardCard>
  );
}
