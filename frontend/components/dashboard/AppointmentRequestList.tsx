'use client';

import React, { useState } from 'react';
import { Calendar, Clock, Check, CircleX } from 'lucide-react';
import DashboardCard from '@/components/ui/DashboardCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { AppointmentRequest } from '@/lib/types';
import { api } from '@/lib/api';
import { isMockMode } from '@/lib/mockProvider';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/lib/context/ToastContext';

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

const avatarColors = ['#1F6DB2', '#E65100', '#6A1B9A', '#00796B', '#CC25B0'];

interface AppointmentRequestListProps {
  requests: AppointmentRequest[];
  onViewAll?: () => void;
}

export default function AppointmentRequestList({
  requests,
  onViewAll,
}: AppointmentRequestListProps) {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const [decisions, setDecisions] = useState<Record<string, 'approved' | 'rejected'>>({});

  async function handleDecision(req: AppointmentRequest, decision: 'approved' | 'rejected') {
    setBusy(req.id);
    try {
      if (!isMockMode()) await api.appointments.decide(req.id, decision === 'approved' ? 'approve' : 'reject');
      setDecisions(prev => ({ ...prev, [req.id]: decision }));
      if (!isMockMode()) await queryClient.invalidateQueries();
      showToast(`Appointment for ${req.patientName} ${decision}${isMockMode() ? ' (demo only)' : ' and saved'}.`, 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Unable to save decision', 'warning');
    } finally { setBusy(null); }
  }

  return (
    <DashboardCard
      title="Appointment Request"
      actionLabel="All Appointments"
      onAction={onViewAll}
      noPadding
      className="h-full"
    >
      <div className="px-5 py-2">
        {requests.length === 0 ? (
          <div className="py-12 text-center text-[13.5px] text-[#475569]">
            No pending appointment requests.
          </div>
        ) : (
          <ul>
            {requests.map((req, i) => {
              const decision = decisions[req.id];
              return (
                <li
                  key={req.id}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-3 py-3"
                  style={{
                    borderBottom: i < requests.length - 1 ? '1px solid #F1F5F9' : 'none',
                  }}
                >
                  {/* Avatar */}
                  <div
                    className="shrink-0 flex items-center justify-center rounded-[6px] text-white text-xs font-semibold"
                    style={{
                      width: '40px',
                      height: '40px',
                      backgroundColor: avatarColors[i % avatarColors.length],
                    }}
                  >
                    {getInitials(req.patientName)}
                  </div>

                  {/* Name & Date/Time */}
                  <div className="flex-1 min-w-0">
                    <div
                      className="text-[#0F172A] font-semibold truncate"
                      style={{ fontSize: '14px', lineHeight: '20px' }}
                    >
                      {req.patientName}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[#475569]">
                      <Calendar size={12} className="shrink-0 text-[#64748B]" />
                      <span style={{ fontSize: '12px' }}>{req.date}</span>
                      <span className="text-[#CBD5E1] mx-0.5">|</span>
                      <Clock size={12} className="shrink-0 text-[#64748B]" />
                      <span style={{ fontSize: '12px' }}>{req.time}</span>
                    </div>
                  </div>

                  {/* Department badge */}
                  <StatusBadge status={req.department} className="shrink-0" />

                  {/* Action buttons or decision badge */}
                  {decision ? (
                    <span
                      className="inline-flex items-center px-2 rounded-[5px] text-[12px] font-medium shrink-0"
                      style={{
                        height: '24px',
                        color: decision === 'approved' ? '#09800F' : '#B71C1C',
                        backgroundColor: decision === 'approved' ? '#EEF9F1' : '#FBECEA',
                      }}
                    >
                      {decision === 'approved' ? 'Approved' : 'Rejected'}
                    </span>
                  ) : (
                    <div className="flex items-center gap-2 shrink-0 ml-1">
                      <button
                        type="button"
                        disabled={busy !== null}
                        onClick={() => handleDecision(req, 'rejected')}
                        className="w-8 h-8 rounded-[6px] bg-[#F1F5F9] flex items-center justify-center hover:bg-[#FBECEA] hover:text-[#B71C1C] text-[#334155] transition-colors cursor-pointer"
                        title="Reject appointment"
                        aria-label={`Reject ${req.patientName}`}
                      >
                        <CircleX size={15} strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        disabled={busy !== null}
                        onClick={() => handleDecision(req, 'approved')}
                        className="w-8 h-8 rounded-[6px] bg-[#F1F5F9] flex items-center justify-center hover:bg-[#EEF9F1] hover:text-[#09800F] text-[#334155] transition-colors cursor-pointer"
                        title="Approve appointment"
                        aria-label={`Approve ${req.patientName}`}
                      >
                        <Check size={15} strokeWidth={2} />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </DashboardCard>
  );
}
