'use client';

import React, { useState } from 'react';
import { format } from 'date-fns';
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
import { WidgetEmptyState, WidgetErrorState } from '@/components/ui/WidgetStates';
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
import { RequireAuth } from '@/lib/context/AuthContext';
import { useToast } from '@/lib/context/ToastContext';

const APPOINTMENTS_PER_PAGE = 5;

export default function DashboardPage() {
  const { dateRange } = useDateRange();
  return <RequireAuth><DashboardContent key={`${dateRange.from.toISOString()}-${dateRange.to.toISOString()}`} /></RequireAuth>;
}

function DashboardContent() {
  const { dateRange } = useDateRange();
  const { showToast } = useToast();
  const [apptPage, setApptPage] = useState(1);
  const [apptStatusFilter, setApptStatusFilter] = useState('All');

  const fromStr = format(dateRange.from, 'yyyy-MM-dd');
  const toStr = format(dateRange.to, 'yyyy-MM-dd');

  const summaryQuery = useDashboardSummary(fromStr, toStr);
  const patientStatsQuery = usePatientStats(fromStr, toStr);
  const genderSplitQuery = useGenderSplit(fromStr, toStr);
  const topDepartmentsQuery = useTopDepartments(fromStr, toStr);
  const appointmentRequestsQuery = useAppointmentRequests(fromStr, toStr);
  const latestApptsQuery = useLatestAppointments({
    from: fromStr,
    to: toStr,
    status: apptStatusFilter !== 'All' ? apptStatusFilter : undefined,
    page: apptPage,
    limit: APPOINTMENTS_PER_PAGE,
  });
  const doctorsQuery = useDoctors(fromStr, toStr);
  const patientReportsQuery = usePatientReports(fromStr, toStr);
  const patientRecordsQuery = usePatientRecords(fromStr, toStr);

  function scrollToAppointments() {
    const el = document.getElementById('latest-appointments');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function outOfScopeNotice(moduleName: string) {
    showToast(`Full ${moduleName} page is outside the dashboard assignment scope.`, 'info');
  }

  return (
    <DashboardLayout>
      {/* ---- Greeting + Date Range ---- */}
      <GreetingHeader visitCount={summaryQuery.data?.appointments ?? 0} />

      {/* ---- Row 1: KPI Cards ---- */}
      <div className="mt-6">
        {summaryQuery.isLoading ? (
          <KpiCardsRowSkeleton />
        ) : summaryQuery.isError ? (
          <WidgetErrorState
            title="Dashboard Summary"
            message={summaryQuery.error?.message}
            onRetry={() => summaryQuery.refetch()}
          />
        ) : summaryQuery.data ? (
          <KpiCardsRow
            allPatients={summaryQuery.data.allPatients}
            appointments={summaryQuery.data.appointments}
            totalDoctors={summaryQuery.data.totalDoctors}
            transactions={summaryQuery.data.transactions}
            changes={summaryQuery.data.changes}
            trends={summaryQuery.data.trends}
          />
        ) : (
          <WidgetEmptyState title="Dashboard Summary" />
        )}
      </div>

      {/* ---- Row 2: Appointment Request + Patients Statistics ---- */}
      <div className="flex flex-col xl:flex-row gap-6 mt-6">
        <div className="w-full xl:w-[550px] xl:shrink-0">
          {appointmentRequestsQuery.isLoading ? (
            <CardSkeleton height="403px" />
          ) : appointmentRequestsQuery.isError ? (
            <WidgetErrorState
              title="Appointment Request"
              message={appointmentRequestsQuery.error?.message}
              onRetry={() => appointmentRequestsQuery.refetch()}
            />
          ) : (
            <AppointmentRequestList
              requests={appointmentRequestsQuery.data ?? []}
              onViewAll={scrollToAppointments}
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          {patientStatsQuery.isLoading ? (
            <CardSkeleton height="403px" />
          ) : patientStatsQuery.isError ? (
            <WidgetErrorState
              title="Patients Statistics"
              message={patientStatsQuery.error?.message}
              onRetry={() => patientStatsQuery.refetch()}
            />
          ) : !patientStatsQuery.data || patientStatsQuery.data.totalPatients === 0 ? (
            <WidgetEmptyState
              title="Patients Statistics"
              actionLabel="View All"
              onAction={() => outOfScopeNotice('patient statistics')}
            />
          ) : (
            <PatientStatisticsChart
              data={patientStatsQuery.data}
              onViewAll={() => outOfScopeNotice('patient statistics')}
            />
          )}
        </div>
      </div>

      {/* ---- Row 3: Patient Reports | Patient Visits | Doctors ---- */}
      <div className="flex flex-col lg:flex-row gap-6 mt-6">
        <div className="flex-1 min-w-0">
          {patientReportsQuery.isLoading ? (
            <CardSkeleton height="390px" />
          ) : patientReportsQuery.isError ? (
            <WidgetErrorState
              title="Patient Reports"
              message={patientReportsQuery.error?.message}
              onRetry={() => patientReportsQuery.refetch()}
            />
          ) : (
            <PatientReportsList
              reports={patientReportsQuery.data ?? []}
              onViewAll={() => outOfScopeNotice('patient reports')}
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          {genderSplitQuery.isLoading ? (
            <CardSkeleton height="390px" />
          ) : genderSplitQuery.isError ? (
            <WidgetErrorState
              title="Patient Visits"
              message={genderSplitQuery.error?.message}
              onRetry={() => genderSplitQuery.refetch()}
            />
          ) : !genderSplitQuery.data || genderSplitQuery.data.total === 0 ? (
            <WidgetEmptyState
              title="Patient Visits"
              actionLabel="View All"
              onAction={() => outOfScopeNotice('patient visits')}
            />
          ) : (
            <PatientVisitsGauge
              data={genderSplitQuery.data}
              onViewAll={() => outOfScopeNotice('patient visits')}
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          {doctorsQuery.isLoading ? (
            <CardSkeleton height="390px" />
          ) : doctorsQuery.isError ? (
            <WidgetErrorState
              title="Doctors"
              message={doctorsQuery.error?.message}
              onRetry={() => doctorsQuery.refetch()}
            />
          ) : !doctorsQuery.data || doctorsQuery.data.length === 0 ? (
            <WidgetEmptyState
              title="Doctors"
              actionLabel="View All"
              onAction={() => outOfScopeNotice('doctors directory')}
              message="No doctors available."
            />
          ) : (
            <DoctorsList
              doctors={doctorsQuery.data}
              onViewAll={() => outOfScopeNotice('doctors directory')}
            />
          )}
        </div>
      </div>

      {/* ---- Row 4: Top Departments + Patient Record ---- */}
      <div className="flex flex-col xl:flex-row gap-6 mt-6">
        <div className="w-full xl:w-[445px] xl:shrink-0">
          {topDepartmentsQuery.isLoading ? (
            <CardSkeleton height="380px" />
          ) : topDepartmentsQuery.isError ? (
            <WidgetErrorState
              title="Top Departments"
              message={topDepartmentsQuery.error?.message}
              onRetry={() => topDepartmentsQuery.refetch()}
            />
          ) : !topDepartmentsQuery.data || topDepartmentsQuery.data.departments.length === 0 ? (
            <WidgetEmptyState
              title="Top Departments"
              actionLabel="All Departments"
              onAction={() => outOfScopeNotice('departments')}
            />
          ) : (
            <DepartmentDonutChart
              data={topDepartmentsQuery.data}
              onAllDepartments={() => outOfScopeNotice('departments')}
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          {patientRecordsQuery.isLoading ? (
            <CardSkeleton height="380px" />
          ) : patientRecordsQuery.isError ? (
            <WidgetErrorState
              title="Patient Record"
              message={patientRecordsQuery.error?.message}
              onRetry={() => patientRecordsQuery.refetch()}
            />
          ) : !patientRecordsQuery.data || patientRecordsQuery.data.length === 0 ? (
            <WidgetEmptyState
              title="Patient Record"
              actionLabel="View All"
              onAction={() => outOfScopeNotice('patient registry')}
            />
          ) : (
            <PatientRecordTable
              records={patientRecordsQuery.data}
              onViewAll={() => outOfScopeNotice('patient registry')}
            />
          )}
        </div>
      </div>

      {/* ---- Row 5: Latest Appointments ---- */}
      <div id="latest-appointments" className="mt-6">
        {latestApptsQuery.isLoading ? (
          <CardSkeleton height="380px" />
        ) : latestApptsQuery.isError ? (
          <WidgetErrorState
            title="Latest Appointments"
            message={latestApptsQuery.error?.message}
            onRetry={() => latestApptsQuery.refetch()}
          />
        ) : (
          <LatestAppointmentsTable
            appointments={latestApptsQuery.data?.data ?? []}
            total={latestApptsQuery.data?.total ?? 0}
            page={apptPage}
            limit={APPOINTMENTS_PER_PAGE}
            onPageChange={(p) => setApptPage(p)}
            onStatusFilter={(s) => {
              setApptStatusFilter(s);
              setApptPage(1);
            }}
            statusFilter={apptStatusFilter}
            onViewAll={() => {
              setApptStatusFilter('All');
              setApptPage(1);
              showToast('Showing all appointment statuses.', 'info');
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
}

// ---- Fallback Skeletons ----

function KpiCardsRowSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-white animate-pulse"
          style={{ borderRadius: '18px', height: '140px', border: '1px solid #E2E8F0' }}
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
