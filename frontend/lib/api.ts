import { Appointment, AppointmentRequest, AuthResponse, DashboardSummary, Doctor, GenderSplit, PatientStats, PaginatedResponse, TopDepartments, PatientRecord, PatientReport, User } from './types';
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const isLogin = path.endsWith('/auth/login');
  const token = typeof window !== 'undefined' && !isLogin ? sessionStorage.getItem('hms_token') : null;
  const res = await fetch(BASE_URL + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...options?.headers },
  });
  if (token && sessionStorage.getItem('hms_token') !== token) throw new ApiError('Session changed', 401);
  if (!res.ok) {
    if (res.status === 401 && !isLogin && typeof window !== 'undefined') window.dispatchEvent(new Event('hms:unauthorized'));
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new ApiError(Array.isArray(error.message) ? error.message.join('; ') : error.message || `HTTP ${res.status}`, res.status);
  }
  return res.json();
}
function dateQuery(from?: string, to?: string) {
  const q = new URLSearchParams();
  if (from) q.set('from', from);
  if (to) q.set('to', to);
  return q.size ? '?' + q.toString() : '';
}
export const api = {
  auth: {
    login: (email: string, password: string): Promise<AuthResponse> => request('/api/v1/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    me: (): Promise<User> => request('/api/v1/auth/me'),
  },
  dashboard: {
    summary: (from?: string, to?: string): Promise<DashboardSummary> => request('/api/v1/dashboard/summary' + dateQuery(from, to)),
    patientStats: (from?: string, to?: string): Promise<PatientStats> => request('/api/v1/dashboard/patient-stats' + dateQuery(from, to)),
    genderSplit: (from?: string, to?: string): Promise<GenderSplit> => request('/api/v1/dashboard/gender-split' + dateQuery(from, to)),
    topDepartments: (from?: string, to?: string): Promise<TopDepartments> => request('/api/v1/dashboard/top-departments' + dateQuery(from, to)),
  },
  doctors: { list: (from?: string, to?: string): Promise<Doctor[]> => request('/api/v1/doctors' + dateQuery(from, to)) },
  patients: {
    reports: (from?: string, to?: string): Promise<PatientReport[]> => request('/api/v1/patients/reports' + dateQuery(from, to)),
    records: (from?: string, to?: string): Promise<PatientRecord[]> => request('/api/v1/patients/records' + dateQuery(from, to)),
  },
  appointments: {
    list: (params: { from?: string; to?: string; status?: string; page?: number; limit?: number }): Promise<PaginatedResponse<Appointment>> => {
      const q = new URLSearchParams();
      for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== '') q.set(key, String(value));
      return request('/api/v1/appointments?' + q.toString());
    },
    requests: (from?: string, to?: string): Promise<AppointmentRequest[]> => request('/api/v1/appointments/requests' + dateQuery(from, to)),
    decide: (id: string, action: 'approve' | 'reject'): Promise<{id: string; status: string}> => request(`/api/v1/appointments/${encodeURIComponent(id)}/decision`, { method: 'PATCH', body: JSON.stringify({ action }) }),
  },
};
