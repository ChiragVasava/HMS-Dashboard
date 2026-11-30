'use client';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { withMock } from '../mockProvider';
import { useAuth } from '../context/AuthContext';
import { mockDashboardSummary, mockPatientStats, mockGenderSplit, mockTopDepartments, mockAppointmentRequests, mockLatestAppointments, mockDoctors, mockPatientReports, mockPatientRecords } from '../mockData';

function useHospitalQuery<T>(key: unknown[], mock: () => T, real: () => Promise<T>) {
  const { user } = useAuth();
  return useQuery({ queryKey: [user?.hospitalId, ...key], enabled: Boolean(user), queryFn: () => withMock(mock, real), staleTime: 60_000 });
}
export function useDashboardSummary(from?: string, to?: string) {
  return useHospitalQuery(['summary', from, to], () => mockDashboardSummary, () => api.dashboard.summary(from, to));
}
export function usePatientStats(from?: string, to?: string) {
  return useHospitalQuery(['patient-stats', from, to], () => mockPatientStats, () => api.dashboard.patientStats(from, to));
}
export function useGenderSplit(from?: string, to?: string) {
  return useHospitalQuery(['gender', from, to], () => mockGenderSplit, () => api.dashboard.genderSplit(from, to));
}
export function useTopDepartments(from?: string, to?: string) {
  return useHospitalQuery(['departments', from, to], () => mockTopDepartments, () => api.dashboard.topDepartments(from, to));
}
export function useAppointmentRequests(from?: string, to?: string) {
  return useHospitalQuery(['requests', from, to], () => mockAppointmentRequests, () => api.appointments.requests(from, to));
}
export function useLatestAppointments(params: { from?: string; to?: string; status?: string; page: number; limit: number }) {
  return useHospitalQuery(['appointments', params], () => {
    const rows = mockLatestAppointments.filter(a => !params.status || params.status === 'All' || a.status === params.status);
    return { data: rows.slice((params.page - 1) * params.limit, params.page * params.limit), total: rows.length, page: params.page, limit: params.limit };
  }, () => api.appointments.list(params));
}
export function useDoctors(from?: string, to?: string) {
  return useHospitalQuery(['doctors', from, to], () => mockDoctors, () => api.doctors.list(from, to));
}
export function usePatientReports(from?: string, to?: string) {
  return useHospitalQuery(['reports', from, to], () => mockPatientReports, () => api.patients.reports(from, to));
}
export function usePatientRecords(from?: string, to?: string) {
  return useHospitalQuery(['records', from, to], () => mockPatientRecords, () => api.patients.records(from, to));
}
