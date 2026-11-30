'use client';

import React from 'react';
import DashboardCard from '@/components/ui/DashboardCard';
import { GenderSplit } from '@/lib/types';

interface PatientVisitsGaugeProps {
  data: GenderSplit;
  onViewAll?: () => void;
}

/**
 * Custom SVG segmented semicircular gauge matching Figma Dashboard v1.
 * Draws 36 arc segments across 180° (left to right):
 * - First portion: Blue (#1F6DB2)
 * - Second portion: Purple (#6A1B9A)
 * - Remainder: Light grey (#E2E8F0)
 */
function SegmentedGauge({ total, maleShare, femaleShare }: { total: number; maleShare: number; femaleShare: number }) {
  const cx = 130;
  const cy = 112;
  const r = 92;
  const innerR = 62;
  const totalSegments = 36;
  const blueSegments = Math.round(totalSegments * maleShare);
  const femaleEnd = Math.round(totalSegments * (maleShare + femaleShare));
  const gapDeg = 2.6;
  const segDeg = (180 - (totalSegments - 1) * gapDeg) / totalSegments;

  function polarToCart(angle: number, radius: number) {
    const rad = (angle * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy - radius * Math.sin(rad),
    };
  }

  function describeSegment(startDeg: number, endDeg: number, outer: number, inner: number) {
    const s1 = polarToCart(startDeg, outer);
    const e1 = polarToCart(endDeg, outer);
    const s2 = polarToCart(endDeg, inner);
    const e2 = polarToCart(startDeg, inner);
    return [
      `M ${s1.x.toFixed(2)} ${s1.y.toFixed(2)}`,
      `A ${outer} ${outer} 0 0 0 ${e1.x.toFixed(2)} ${e1.y.toFixed(2)}`,
      `L ${s2.x.toFixed(2)} ${s2.y.toFixed(2)}`,
      `A ${inner} ${inner} 0 0 1 ${e2.x.toFixed(2)} ${e2.y.toFixed(2)}`,
      'Z',
    ].join(' ');
  }

  const segments: { path: string; color: string }[] = [];
  for (let i = 0; i < totalSegments; i++) {
    const startDeg = 180 - i * (segDeg + gapDeg);
    const endDeg = startDeg - segDeg;
    let color = '#E2E8F0';
    if (i < blueSegments) {
      color = '#1F6DB2';
    } else if (i < femaleEnd) {
      color = '#6A1B9A';
    }
    segments.push({
      path: describeSegment(endDeg, startDeg, r, innerR),
      color,
    });
  }

  return (
    <svg viewBox="0 0 260 128" width="100%" style={{ maxHeight: '145px' }}>
      {segments.map((seg, i) => (
        <path key={i} d={seg.path} fill={seg.color} />
      ))}
      <text
        x={cx}
        y={cy - 18}
        textAnchor="middle"
        fill="#475569"
        fontSize="12"
        fontFamily="Inter, sans-serif"
      >
        All Patients
      </text>
      <text
        x={cx}
        y={cy + 12}
        textAnchor="middle"
        fill="#0F172A"
        fontSize="24"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
      >
        {total}
      </text>
    </svg>
  );
}

export default function PatientVisitsGauge({ data, onViewAll }: PatientVisitsGaugeProps) {
  const maleShare =
    data.total > 0 ? data.male.count / data.total : 0;

  return (
    <DashboardCard title="Patient Visits" actionLabel="View All" onAction={onViewAll} className="h-full">
      <div className="flex flex-col justify-between h-full">
        {/* Gauge */}
        <div className="flex justify-center pt-2 pb-4">
          <div style={{ width: '250px' }}>
            <SegmentedGauge total={data.total} maleShare={maleShare} femaleShare={data.total ? data.female.count / data.total : 0} />
          </div>
        </div>

        {((data.other?.count ?? 0) + (data.unknown?.count ?? 0)) > 0 && <p className="text-xs text-slate-600">Other / unknown: {(data.other?.count ?? 0) + (data.unknown?.count ?? 0)} (grey segments)</p>}
        {/* Male & Female breakdown */}
        <div className="space-y-4 pt-2">
          {/* Male */}
          <div className="flex items-center gap-3">
            <div
              className="shrink-0 flex items-center justify-center rounded-full bg-[#1F6DB2] text-white"
              style={{ width: '40px', height: '40px' }}
            >
              <span className="text-[18px] leading-none font-semibold">♂</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[#0F172A] font-semibold" style={{ fontSize: '14px', lineHeight: '20px' }}>
                Male
              </div>
              <div className="text-[12px] mt-0.5">
                <span className={data.male.change >= 0 ? 'text-[#09800F]' : 'text-[#B71C1C]'}>
                  {data.male.change >= 0 ? '+' : ''}{data.male.change} pp
                </span>{' '}
                <span className="text-[#475569]">vs previous period</span>
              </div>
            </div>
            <div className="text-[#0F172A] font-bold shrink-0" style={{ fontSize: '16px' }}>
              {data.male.percent}%
            </div>
          </div>

          {/* Female */}
          <div className="flex items-center gap-3">
            <div
              className="shrink-0 flex items-center justify-center rounded-full bg-[#6A1B9A] text-white"
              style={{ width: '40px', height: '40px' }}
            >
              <span className="text-[18px] leading-none font-semibold">♀</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[#0F172A] font-semibold" style={{ fontSize: '14px', lineHeight: '20px' }}>
                Female
              </div>
              <div className="text-[12px] mt-0.5">
                <span className={data.female.change >= 0 ? 'text-[#09800F]' : 'text-[#B71C1C]'}>
                  {data.female.change >= 0 ? '+' : ''}{data.female.change} pp
                </span>{' '}
                <span className="text-[#475569]">vs previous period</span>
              </div>
            </div>
            <div className="text-[#0F172A] font-bold shrink-0" style={{ fontSize: '16px' }}>
              {data.female.percent}%
            </div>
          </div>
        </div>
      </div>
    </DashboardCard>
  );
}
