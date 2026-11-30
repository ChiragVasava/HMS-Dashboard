// TypeScript interfaces for HMS 360 Dashboard

export interface User {
  hospitalId: string;
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'doctor' | 'nurse' | 'receptionist';
  avatar?: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface DashboardSummary {
  allPatients: number;
  appointments: number;
  totalDoctors: number;
  transactions: number;
  changes: {
    allPatients: number | null;
    appointments: number | null;
    totalDoctors: number | null;
    transactions: number | null;
  };
  trends?: Record<'allPatients' | 'appointments' | 'totalDoctors' | 'transactions', { v: number }[]>;
  currency?: string;
}

export interface DailyPatientData {
  date: string;
  newPatients: number;
  oldPatients: number;
}

export interface PatientStats {
  totalPatients: number;
  daily: DailyPatientData[];
}

export interface GenderSplit {
  total: number;
  other?: { count: number; percent: number; change: number };
  unknown?: { count: number; percent: number; change: number };
  male: { count: number; percent: number; change: number };
  female: { count: number; percent: number; change: number };
}

export interface Department {
  revenue?: number;
  name: string;
  count: number;
  color: string;
}

export interface TopDepartments {
  departments: Department[];
  totalAppointments: number;
  revenueGenerated: number;
}

export type AppointmentStatus = 'Inprogress' | 'Confirmed' | 'Completed' | 'Pending' | 'Cancelled';
export type SessionType = 'Visit' | 'Consultation';

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientAvatar?: string;
  sessionType: SessionType;
  doctorName: string;
  doctorAvatar?: string;
  status: AppointmentStatus;
  dateTime: string;
  department: string;
}

export interface AppointmentRequest {
  id: string;
  patientName: string;
  patientAvatar?: string;
  date: string;
  time: string;
  department: string;
}

export type DepartmentBadgeColor = 'info' | 'teal' | 'purple' | 'success' | 'danger';

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  avatar?: string;
  status: 'Available' | 'Unavailable';
}

export interface PatientReport {
  id: string;
  patientName: string;
  testType: string;
  iconColor: string;
  iconBg: string;
  date?: string;
}

export interface PatientRecord {
  id: string;
  patientName: string;
  avatar?: string;
  gender: 'Male' | 'Female' | 'Other' | 'Unknown';
  department: string;
  departmentColor: DepartmentBadgeColor;
  lastVisit: string;
}

export interface DateRange {
  from: Date;
  to: Date;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
