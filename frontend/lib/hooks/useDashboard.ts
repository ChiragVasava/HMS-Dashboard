'use client';

import { useQuery } from '@tanstack/react-query';
import { differenceInCalendarDays, parseISO } from 'date-fns';
import { api } from '../api';
import { withMock } from '../mockProvider';
import {
  mockDashboardSummary,
  mockPatientStats,
  mockGenderSplit,
  mockTopDepartments,
  mockAppointmentRequests,
  mockLatestAppointments,
  mockDoctors,
  mockPatientReports,
  mockPatientRecords,
} from '../mockData';

function getRangeFactor(from?: string, to?: string): number {
  if (!from || !to) return 1;
  try {
    const days = Math.max(1, differenceInCalendarDays(parseISO(to), parseISO(from)) + 1);
    return days / 7;
  } catch {
    return 1;
  }
}

export function useDashboardSummary(from?: string, to?: string) {
  return useQuery({
    queryKey: ['dashboard-summary', from, to],
    queryFn: () =>
      withMock(
        () => {
          const factor = getRangeFactor(from, to);
          if (Math.abs(factor - 1) < 0.01) return mockDashboardSummary;
          return {
            allPatients: Math.round(mockDashboardSummary.allPatients * factor),
            appointments: Math.round(mockDashboardSummary.appointments * factor),
            totalDoctors: mockDashboardSummary.totalDoctors,
            transactions: Number((mockDashboardSummary.transactions * factor).toFixed(2)),
            changes: mockDashboardSummary.changes,
          };
        },
        () => api.dashboard.summary(from, to)
      ),
    staleTime: 5 * 60 * 1000,
  });
}

export function usePatientStats(from?: string, to?: string) {
  return useQuery({
    queryKey: ['patient-stats', from, to],
    queryFn: () =>
      withMock(
        () => {
          const factor = getRangeFactor(from, to);
          if (Math.abs(factor - 1) < 0.01) return mockPatientStats;
          return {
            totalPatients: Math.round(mockPatientStats.totalPatients * factor),
            daily: mockPatientStats.daily.map((d) => ({
              ...d,
              newPatients: Math.min(80, Math.round(d.newPatients * Math.min(factor, 1.4))),
              oldPatients: Math.min(80, Math.round(d.oldPatients * Math.min(factor, 1.4))),
            })),
          };
        },
        () => api.dashboard.patientStats(from, to)
      ),
    staleTime: 5 * 60 * 1000,
  });
}

export function useGenderSplit(from?: string, to?: string) {
  return useQuery({
    queryKey: ['gender-split', from, to],
    queryFn: () =>
      withMock(
        () => {
          const factor = getRangeFactor(from, to);
          if (Math.abs(factor - 1) < 0.01) return mockGenderSplit;
          return {
            ...mockGenderSplit,
            total: Math.round(mockGenderSplit.total * factor),
            male: {
              ...mockGenderSplit.male,
              count: Math.round(mockGenderSplit.male.count * factor),
            },
            female: {
              ...mockGenderSplit.female,
              count: Math.round(mockGenderSplit.female.count * factor),
            },
          };
        },
        () => api.dashboard.genderSplit(from, to)
      ),
    staleTime: 5 * 60 * 1000,
  });
}

export function useTopDepartments(from?: string, to?: string) {
  return useQuery({
    queryKey: ['top-departments', from, to],
    queryFn: () =>
      withMock(
        () => {
          const factor = getRangeFactor(from, to);
          if (Math.abs(factor - 1) < 0.01) return mockTopDepartments;
          return {
            ...mockTopDepartments,
            departments: mockTopDepartments.departments.map((d) => ({
              ...d,
              count: Math.round(d.count * factor),
            })),
            totalAppointments: Math.round(mockTopDepartments.totalAppointments * factor),
            revenueGenerated: Number((mockTopDepartments.revenueGenerated * factor).toFixed(2)),
          };
        },
        () => api.dashboard.topDepartments(from, to)
      ),
    staleTime: 10 * 60 * 1000,
  });
}

export function useAppointmentRequests() {
  return useQuery({
    queryKey: ['appointment-requests'],
    queryFn: () =>
      withMock(
        () => mockAppointmentRequests,
        () => api.appointments.requests()
      ),
    staleTime: 2 * 60 * 1000,
  });
}

export function useLatestAppointments(params: {
  from?: string;
  to?: string;
  status?: string;
  page: number;
  limit: number;
}) {
  return useQuery({
    queryKey: ['latest-appointments', params],
    queryFn: () =>
      withMock(
        () => {
          let data = [...mockLatestAppointments];
          if (params.status && params.status !== 'All') {
            data = data.filter((a) => a.status === params.status);
          }
          const total = data.length;
          const start = (params.page - 1) * params.limit;
          const paged = data.slice(start, start + params.limit);
          return { data: paged, total, page: params.page, limit: params.limit };
        },
        () => api.appointments.list(params)
      ),
    staleTime: 2 * 60 * 1000,
  });
}

export function useDoctors(from?: string, to?: string) {
  return useQuery({
    queryKey: ['doctors', from, to],
    queryFn: () =>
      withMock(
        () => mockDoctors,
        () => api.doctors.list(from, to)
      ),
    staleTime: 10 * 60 * 1000,
  });
}

export function usePatientReports() {
  return useQuery({
    queryKey: ['patient-reports'],
    queryFn: () =>
      withMock(
        () => mockPatientReports,
        () => Promise.resolve(mockPatientReports)
      ),
    staleTime: 5 * 60 * 1000,
  });
}

export function usePatientRecords() {
  return useQuery({
    queryKey: ['patient-records'],
    queryFn: () =>
      withMock(
        () => mockPatientRecords,
        () => Promise.resolve(mockPatientRecords)
      ),
    staleTime: 5 * 60 * 1000,
  });
}
