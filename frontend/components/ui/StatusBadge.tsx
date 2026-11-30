import React from 'react';
import { AppointmentStatus } from '@/lib/types';

const statusConfig: Record<
  string,
  { text: string; color: string; bg: string }
> = {
  Inprogress: { text: 'Inprogress', color: '#6A1B9A', bg: '#F1EBF7' },
  Confirmed: { text: 'Confirmed', color: '#1976D2', bg: '#EBF3FC' },
  Completed: { text: 'Completed', color: '#09800F', bg: '#EEF9F1' },
  Pending: { text: 'Pending', color: '#1976D2', bg: '#EBF3FC' },
  Cancelled: { text: 'Cancelled', color: '#B71C1C', bg: '#FBECEA' },
  Available: { text: 'Available', color: '#09800F', bg: '#EEF9F1' },
  Unavailable: { text: 'Unavailable', color: '#B71C1C', bg: '#FBECEA' },
  Urology: { text: 'Urology', color: '#09800F', bg: '#EEF9F1' },
  Cardiology: { text: 'Cardiology', color: '#1976D2', bg: '#EBF3FC' },
  Dermatology: { text: 'Dermatology', color: '#00796B', bg: '#EBF2F1' },
  'ENT Surgery': { text: 'ENT Surgery', color: '#6A1B9A', bg: '#F1EBF7' },
  Radiology: { text: 'Radiology', color: '#1976D2', bg: '#EBF3FC' },
  Neurology: { text: 'Neurology', color: '#1976D2', bg: '#EBF3FC' },
  Orthopedics: { text: 'Orthopedics', color: '#E65100', bg: '#FEF0E6' },
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const config = statusConfig[status] || {
    text: status,
    color: '#334155',
    bg: '#EEF2F7',
  };

  return (
    <span
      className={`inline-flex items-center px-2 rounded-[5px] text-[12px] font-medium ${className}`}
      style={{
        color: config.color,
        backgroundColor: config.bg,
        height: '20px',
        lineHeight: '18px',
        fontWeight: 500,
      }}
    >
      {config.text}
    </span>
  );
}
