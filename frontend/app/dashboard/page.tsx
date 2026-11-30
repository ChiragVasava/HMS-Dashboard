'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import GreetingHeader from '@/components/dashboard/GreetingHeader';
import KpiCardsRow from '@/components/dashboard/KpiCard';
import AppointmentRequestList from '@/components/dashboard/AppointmentRequestList';
import PatientStatisticsChart from '@/components/dashboard/PatientStatisticsChart';
import PatientReportsList from '@/components/dashboard/PatientReportsList';
import PatientVisitsGauge from '@/components/dashboard/PatientVisitsGauge';
import DoctorsList from '@/components/dashboard/DoctorsList';
import DepartmentDonutChart from '@/components/dashboard/DepartmentDonutChart';
import PatientRecordTable from '@/components/dashboard/PatientRecordTable';
import LatestAppointmentsTable from '@/components/dashboard/LatestAppointmentsTable';
import {
  useDashboardSummary,
  usePatientStats,
  useGenderSplit,
  useTopDepartments,
  useAppointmentRequests,
  useLatestAppointments,
  useDoctors,
  usePatientReports,
  usePatientRecords,
} from '@/lib/hooks/useDashboard';
import { useDateRange } from '@/lib/context/DateRangeContext';
import { format } from 'date-fns';

const APPOINTMENTS_PER_PAGE = 5;

export default function DashboardPage() {
  const { dateRange } = useDateRange();
  const [apptPage, setApptPage] = useState(1);
  const [apptStatusFilter, setApptStatusFilter] = useState('All');

  const fromStr = format(dateRange.from, 'yyyy-MM-dd');
  const toStr = format(dateRange.to, 'yyyy-MM-dd');

  // Data hooks
  const { data: summary } = useDashboardSummary(fromStr, toStr);
  const { data: patientStats } = usePatientStats(fromStr, toStr);
  const { data: genderSplit } = useGenderSplit(fromStr, toStr);
  const { data: topDepartments } = useTopDepartments();
  const { data: appointmentRequests } = useAppointmentRequests();
  const { data: latestAppts } = useLatestAppointments({
    from: fromStr,
    to: toStr,
    status: apptStatusFilter !== 'All' ? apptStatusFilter : undefined,
    page: apptPage,
    limit: APPOINTMENTS_PER_PAGE,
  });
  const { data: doctors } = useDoctors();
  const { data: patientReports } = usePatientReports();
  const { data: patientRecords } = usePatientRecords();

  return (
    <DashboardLayout>
      {/* ---- Greeting + Date Range ---- */}
      <GreetingHeader visitCount={summary?.appointments ?? 10} />

      {/* ---- Row 1: KPI Cards ---- */}
      <div className="mt-6">
        {summary ? (
          <KpiCardsRow
            allPatients={summary.allPatients}
            appointments={summary.appointments}
            totalDoctors={summary.totalDoctors}
            transactions={summary.transactions}
            changes={summary.changes}
          />
        ) : (
          <KpiCardsRowSkeleton />
        )}
      </div>

      {/* ---- Row 2: Appointment Request + Patients Statistics ---- */}
      <div className="flex gap-6 mt-6">
        <div style={{ width: '550px', flexShrink: 0 }}>
          <AppointmentRequestList requests={appointmentRequests ?? []} />
        </div>
        <div className="flex-1 min-w-0">
          {patientStats ? (
            <PatientStatisticsChart data={patientStats} />
          ) : (
            <CardSkeleton height="100%" />
          )}
        </div>
      </div>

      {/* ---- Row 3: Patient Reports | Patient Visits | Doctors ---- */}
      <div className="flex gap-6 mt-6">
        <div className="flex-1 min-w-0">
          <PatientReportsList reports={patientReports ?? []} />
        </div>
        <div className="flex-1 min-w-0">
          {genderSplit ? (
            <PatientVisitsGauge data={genderSplit} />
          ) : (
            <CardSkeleton />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <DoctorsList doctors={doctors ?? []} />
        </div>
      </div>

      {/* ---- Row 4: Top Departments + Patient Record ---- */}
      <div className="flex gap-6 mt-6">
        <div style={{ width: '445px', flexShrink: 0 }}>
          {topDepartments ? (
            <DepartmentDonutChart data={topDepartments} />
          ) : (
            <CardSkeleton />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <PatientRecordTable records={patientRecords ?? []} />
        </div>
      </div>

      {/* ---- Row 5: Latest Appointments ---- */}
      <div className="mt-6">
        <LatestAppointmentsTable
          appointments={latestAppts?.data ?? []}
          total={latestAppts?.total ?? 0}
          page={apptPage}
          limit={APPOINTMENTS_PER_PAGE}
          onPageChange={(p) => setApptPage(p)}
          onStatusFilter={(s) => { setApptStatusFilter(s); setApptPage(1); }}
          statusFilter={apptStatusFilter}
        />
      </div>
    </DashboardLayout>
  );
}

// ---- Fallback Skeletons ----

function KpiCardsRowSkeleton() {
  return (
    <div className="flex gap-6">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex-1 bg-white animate-pulse"
          style={{ borderRadius: '18px', height: '130px', border: '1px solid #E2E8F0' }}
        />
      ))}
    </div>
  );
}

function CardSkeleton({ height = '300px' }: { height?: string }) {
  return (
    <div
      className="bg-white animate-pulse"
      style={{ borderRadius: '18px', height, border: '1px solid #E2E8F0' }}
    />
  );
}
