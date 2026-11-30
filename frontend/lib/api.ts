// Centralized API client for HMS 360

import {
  Appointment,
  AppointmentRequest,
  AuthResponse,
  DashboardSummary,
  Doctor,
  GenderSplit,
  PatientStats,
  PaginatedResponse,
  TopDepartments,
} from './types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const token =
    typeof window !== 'undefined' ? sessionStorage.getItem('hms_token') : null;

  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers || {}),
    },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }
  return res.json();
}

function dateQuery(from?: string, to?: string) {
  const q = new URLSearchParams();
  if (from) q.set('from', from);
  if (to) q.set('to', to);
  const str = q.toString();
  return str ? `?${str}` : '';
}

export const api = {
  auth: {
    login: (email: string, password: string): Promise<AuthResponse> =>
      request('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
  },
  dashboard: {
    summary: (from?: string, to?: string): Promise<DashboardSummary> =>
      request(`/api/v1/dashboard/summary${dateQuery(from, to)}`),
    patientStats: (from?: string, to?: string): Promise<PatientStats> =>
      request(`/api/v1/dashboard/patient-stats${dateQuery(from, to)}`),
    genderSplit: (from?: string, to?: string): Promise<GenderSplit> =>
      request(`/api/v1/dashboard/gender-split${dateQuery(from, to)}`),
    topDepartments: (from?: string, to?: string): Promise<TopDepartments> =>
      request(`/api/v1/dashboard/top-departments${dateQuery(from, to)}`),
  },
  doctors: {
    list: (from?: string, to?: string): Promise<Doctor[]> =>
      request(`/api/v1/doctors${dateQuery(from, to)}`),
  },
  appointments: {
    list: (params: {
      from?: string;
      to?: string;
      status?: string;
      page?: number;
      limit?: number;
    }): Promise<PaginatedResponse<Appointment>> => {
      const q = new URLSearchParams();
      if (params.from) q.set('from', params.from);
      if (params.to) q.set('to', params.to);
      if (params.status) q.set('status', params.status);
      if (params.page) q.set('page', String(params.page));
      if (params.limit) q.set('limit', String(params.limit));
      return request(`/api/v1/appointments?${q.toString()}`);
    },
    requests: (): Promise<AppointmentRequest[]> =>
      request('/api/v1/appointments/requests'),
  },
};
