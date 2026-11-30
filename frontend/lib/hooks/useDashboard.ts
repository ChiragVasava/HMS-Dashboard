'use client';

import { useQuery } from '@tanstack/react-query';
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
import { AppointmentStatus } from '../types';

export function useDashboardSummary(from?: string, to?: string) {
  return useQuery({
    queryKey: ['dashboard-summary', from, to],
    queryFn: () =>
      withMock(
        () => mockDashboardSummary,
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
        () => mockPatientStats,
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
        () => mockGenderSplit,
        () => api.dashboard.genderSplit(from, to)
      ),
    staleTime: 5 * 60 * 1000,
  });
}

export function useTopDepartments() {
  return useQuery({
    queryKey: ['top-departments'],
    queryFn: () =>
      withMock(
        () => mockTopDepartments,
        () => api.dashboard.topDepartments()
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

export function useDoctors() {
  return useQuery({
    queryKey: ['doctors'],
    queryFn: () =>
      withMock(
        () => mockDoctors,
        () => Promise.resolve(mockDoctors)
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
