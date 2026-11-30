'use client';

import React from 'react';
import { Download, Activity, Zap, Eye, Droplets, Scan } from 'lucide-react';
import DashboardCard from '@/components/ui/DashboardCard';
import { PatientReport } from '@/lib/types';
import { useToast } from '@/lib/context/ToastContext';

const testIcons: Record<string, React.ElementType> = {
  'Hemoglobin': Droplets,
  'X Ray': Zap,
  'MRI Scan': Scan,
  'Blood test': Activity,
  'CT Scan': Eye,
};

interface PatientReportsListProps {
  reports: PatientReport[];
  onViewAll?: () => void;
}

export default function PatientReportsList({ reports, onViewAll }: PatientReportsListProps) {
  const { showToast } = useToast();

  function handleDownload() {
    showToast('Report metadata only. Clinical document downloads are not provided in this demo.', 'info');
  }

  return (
    <DashboardCard title="Patient Reports" actionLabel="View All" onAction={onViewAll} noPadding className="h-full">
      {reports.length === 0 ? (
        <div className="py-12 text-center text-[13.5px] text-[#475569]">
          No patient reports available.
        </div>
      ) : (
        <ul>
          {reports.map((report, i) => {
            const Icon = testIcons[report.testType] || Activity;
            return (
              <li
                key={report.id}
                className="flex items-center gap-3 px-5"
                style={{
                  paddingTop: i === 0 ? '16px' : '12px',
                  paddingBottom: '12px',
                  borderBottom: i < reports.length - 1 ? '1px solid #E2E8F0' : 'none',
                }}
              >
                {/* Icon circle */}
                <div
                  className="shrink-0 flex items-center justify-center rounded-full"
                  style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: report.iconBg,
                  }}
                >
                  <Icon size={20} color={report.iconColor} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div
                    className="text-[#0F172A] font-semibold truncate"
                    style={{ fontSize: '14px', lineHeight: '21px' }}
                  >
                    {report.patientName}
                  </div>
                  <div
                    className="text-[#475569]"
                    style={{ fontSize: '13px', lineHeight: '19.5px' }}
                  >
                    {report.testType} · Demo metadata
                  </div>
                </div>

                {/* Download button */}
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-8 h-8 rounded-[5px] bg-[#EEF2F7] flex items-center justify-center hover:bg-[#E2E8F0] transition-colors shrink-0 cursor-pointer"
                  title="Document unavailable — metadata only"
                  aria-label={`Report information for ${report.patientName}`}
                >
                  <Download size={14} className="text-[#334155]" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardCard>
  );
}
