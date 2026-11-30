'use client';

import React from 'react';
import DashboardCard from '@/components/ui/DashboardCard';
import { GenderSplit } from '@/lib/types';

interface PatientVisitsGaugeProps {
  data: GenderSplit;
}

/**
 * Custom SVG segmented semicircular gauge.
 * Draws 36 arc segments (each ~4.5°) across 180° (from 180° to 0° = left to right top).
 * Blue = filled (proportional to totalPercent), gray = remainder.
 */
function SegmentedGauge({ percent }: { percent: number }) {
  const cx = 130;
  const cy = 110;
  const r = 90;
  const innerR = 60;
  const totalSegments = 36;
  const filledSegments = Math.round((percent / 100) * totalSegments);
  const gapDeg = 3;
  const segDeg = (180 - totalSegments * gapDeg) / totalSegments;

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
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return [
      `M ${s1.x} ${s1.y}`,
      `A ${outer} ${outer} 0 ${large} 0 ${e1.x} ${e1.y}`,
      `L ${s2.x} ${s2.y}`,
      `A ${inner} ${inner} 0 ${large} 1 ${e2.x} ${e2.y}`,
      'Z',
    ].join(' ');
  }

  const segments: { path: string; filled: boolean }[] = [];
  for (let i = 0; i < totalSegments; i++) {
    const startDeg = 180 - i * (segDeg + gapDeg);
    const endDeg = startDeg - segDeg;
    segments.push({
      path: describeSegment(endDeg, startDeg, r, innerR),
      filled: i < filledSegments,
    });
  }

  return (
    <svg viewBox="0 0 260 120" width="100%" style={{ maxHeight: '120px' }}>
      {segments.map((seg, i) => (
        <path
          key={i}
          d={seg.path}
          fill={seg.filled ? '#1F6DB2' : '#E2E8F0'}
          opacity={seg.filled ? 1 : 0.6}
        />
      ))}
      {/* Center text */}
      <text
        x={cx}
        y={cy - 10}
        textAnchor="middle"
        fill="#94A3B8"
        fontSize="11"
        fontFamily="Inter, sans-serif"
      >
        All Patients
      </text>
      <text
        x={cx}
        y={cy + 18}
        textAnchor="middle"
        fill="#0F172A"
        fontSize="24"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
      >
        {percent}%
      </text>
    </svg>
  );
}

export default function PatientVisitsGauge({ data }: PatientVisitsGaugeProps) {
  return (
    <DashboardCard title="Patient Visits" actionLabel="View All">
      {/* Gauge */}
      <div className="flex justify-center mb-2">
        <div style={{ width: '260px' }}>
          <SegmentedGauge percent={data.totalPercent} />
        </div>
      </div>

      {/* Male & Female breakdown */}
      <div className="space-y-3">
        {/* Male */}
        <div className="flex items-center gap-3">
          <div
            className="shrink-0 flex items-center justify-center rounded-full"
            style={{ width: '40px', height: '40px', backgroundColor: '#EBF2F9' }}
          >
            <span style={{ fontSize: '20px' }}>♂</span>
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span
                className="text-[#0F172A] font-semibold"
                style={{ fontSize: '14px' }}
              >
                Male
              </span>
              <span
                className="text-[#0F172A] font-bold"
                style={{ fontSize: '14px' }}
              >
                {data.male.percent}%
              </span>
            </div>
            <div className="flex items-center justify-between mt-0.5">
              <div className="flex-1 bg-[#E2E8F0] rounded-full h-1.5 mr-3">
                <div
                  className="h-1.5 rounded-full bg-[#1F6DB2]"
                  style={{ width: `${data.male.percent}%` }}
                />
              </div>
              <span
                className="inline-flex items-center px-1.5 rounded-[5px] text-[11px] font-medium"
                style={{
                  color: '#B71C1C',
                  backgroundColor: '#FBECEA',
                  whiteSpace: 'nowrap',
                }}
              >
                {data.male.change}% Since Last Week
              </span>
            </div>
          </div>
        </div>

        {/* Female */}
        <div className="flex items-center gap-3">
          <div
            className="shrink-0 flex items-center justify-center rounded-full"
            style={{ width: '40px', height: '40px', backgroundColor: '#F1EBF7' }}
          >
            <span style={{ fontSize: '20px' }}>♀</span>
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span
                className="text-[#0F172A] font-semibold"
                style={{ fontSize: '14px' }}
              >
                Female
              </span>
              <span
                className="text-[#0F172A] font-bold"
                style={{ fontSize: '14px' }}
              >
                {data.female.percent}%
              </span>
            </div>
            <div className="flex items-center justify-between mt-0.5">
              <div className="flex-1 bg-[#E2E8F0] rounded-full h-1.5 mr-3">
                <div
                  className="h-1.5 rounded-full bg-[#6A1B9A]"
                  style={{ width: `${data.female.percent}%` }}
                />
              </div>
              <span
                className="inline-flex items-center px-1.5 rounded-[5px] text-[11px] font-medium"
                style={{
                  color: '#B71C1C',
                  backgroundColor: '#FBECEA',
                  whiteSpace: 'nowrap',
                }}
              >
                {data.female.change}% Since Last Week
              </span>
            </div>
          </div>
        </div>
      </div>
    </DashboardCard>
  );
}
