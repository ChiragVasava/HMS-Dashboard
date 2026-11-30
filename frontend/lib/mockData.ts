// Mock data for HMS 360 Dashboard

import {
  Appointment,
  AppointmentRequest,
  DashboardSummary,
  Doctor,
  GenderSplit,
  PatientRecord,
  PatientReport,
  PatientStats,
  TopDepartments,
} from './types';

export const mockDashboardSummary: DashboardSummary = {
  allPatients: 108,
  appointments: 658,
  totalDoctors: 565,
  transactions: 56523.56,
  changes: {
    allPatients: 20,
    appointments: -15,
    totalDoctors: 18,
    transactions: 12,
  },
};

export const mockSparklineData = {
  allPatients: [
    { v: 30 }, { v: 45 }, { v: 35 }, { v: 55 }, { v: 40 }, { v: 60 }, { v: 70 }, { v: 55 }, { v: 80 }, { v: 65 }, { v: 90 }, { v: 108 }
  ],
  appointments: [
    { v: 90 }, { v: 75 }, { v: 85 }, { v: 65 }, { v: 80 }, { v: 60 }, { v: 70 }, { v: 55 }, { v: 65 }, { v: 50 }, { v: 60 }, { v: 45 }
  ],
  totalDoctors: [
    { v: 300 }, { v: 350 }, { v: 320 }, { v: 400 }, { v: 380 }, { v: 420 }, { v: 450 }, { v: 480 }, { v: 510 }, { v: 530 }, { v: 550 }, { v: 565 }
  ],
  transactions: [
    { v: 20000 }, { v: 30000 }, { v: 25000 }, { v: 40000 }, { v: 35000 }, { v: 45000 }, { v: 42000 }, { v: 48000 }, { v: 50000 }, { v: 52000 }, { v: 54000 }, { v: 56523 }
  ],
};

export const mockPatientStats: PatientStats = {
  totalPatients: 480,
  daily: [
    { date: '25 May', newPatients: 40, oldPatients: 60 },
    { date: '26 May', newPatients: 55, oldPatients: 45 },
    { date: '27 May', newPatients: 35, oldPatients: 65 },
    { date: '28 May', newPatients: 70, oldPatients: 30 },
    { date: '29 May', newPatients: 50, oldPatients: 50 },
    { date: '30 May', newPatients: 45, oldPatients: 55 },
    { date: '31 May', newPatients: 60, oldPatients: 40 },
  ],
};

export const mockGenderSplit: GenderSplit = {
  total: 480,
  totalPercent: 80,
  male: { count: 331, percent: 69, change: -15 },
  female: { count: 149, percent: 56, change: -15 },
};

export const mockTopDepartments: TopDepartments = {
  departments: [
    { name: 'Cardiology', count: 850, color: '#1976D2' },
    { name: 'Neurology', count: 620, color: '#6A1B9A' },
    { name: 'Dermatology', count: 480, color: '#00796B' },
    { name: 'Orthopedics', count: 540, color: '#E65100' },
    { name: 'Urology', count: 390, color: '#09800F' },
    { name: 'Radiology', count: 776, color: '#CC25B0' },
  ],
  totalAppointments: 3656,
  revenueGenerated: 2512.32,
  appointmentsLastMonth: 3125,
};

export const mockAppointmentRequests: AppointmentRequest[] = [
  {
    id: '1',
    patientName: 'James Anderson',
    patientAvatar: undefined,
    date: '25 May 2025',
    time: '10:00 AM',
    department: 'Urology',
  },
  {
    id: '2',
    patientName: 'Sophia Martinez',
    patientAvatar: undefined,
    date: '25 May 2025',
    time: '11:30 AM',
    department: 'Cardiology',
  },
  {
    id: '3',
    patientName: 'Liam Johnson',
    patientAvatar: undefined,
    date: '26 May 2025',
    time: '09:00 AM',
    department: 'Dermatology',
  },
  {
    id: '4',
    patientName: 'Emma Thompson',
    patientAvatar: undefined,
    date: '26 May 2025',
    time: '02:00 PM',
    department: 'ENT Surgery',
  },
  {
    id: '5',
    patientName: 'Noah Williams',
    patientAvatar: undefined,
    date: '27 May 2025',
    time: '03:30 PM',
    department: 'Radiology',
  },
];

export const mockPatientReports: PatientReport[] = [
  { id: '1', patientName: 'Alice Cooper', testType: 'Hemoglobin', iconColor: '#1F6DB2', iconBg: '#EBF2F9', date: '20 May 2025' },
  { id: '2', patientName: 'Bob Harrison', testType: 'X Ray', iconColor: '#E65100', iconBg: '#FEF0E6', date: '21 May 2025' },
  { id: '3', patientName: 'Carol White', testType: 'MRI Scan', iconColor: '#6A1B9A', iconBg: '#F1EBF7', date: '22 May 2025' },
  { id: '4', patientName: 'David Brown', testType: 'Blood test', iconColor: '#B71C1C', iconBg: '#FBECEA', date: '23 May 2025' },
  { id: '5', patientName: 'Eve Wilson', testType: 'CT Scan', iconColor: '#00796B', iconBg: '#EBF2F1', date: '24 May 2025' },
];

export const mockDoctors: Doctor[] = [
  { id: '1', name: 'Dr. William Harrison', specialty: 'Cardiologist', avatar: undefined, status: 'Available' },
  { id: '2', name: 'Dr. Victoria Adams', specialty: 'Neurologist', avatar: undefined, status: 'Available' },
  { id: '3', name: 'Dr. Jonathan Bennett', specialty: 'Dermatologist', avatar: undefined, status: 'Unavailable' },
  { id: '4', name: 'Dr. Natalie Brooks', specialty: 'Orthopedic', avatar: undefined, status: 'Available' },
  { id: '5', name: 'Dr. Samuel Reed', specialty: 'Urologist', avatar: undefined, status: 'Unavailable' },
];

export const mockPatientRecords: PatientRecord[] = [
  { id: 'P001', patientName: 'James Anderson', gender: 'Male', department: 'Urology', departmentColor: 'success', lastVisit: '25 May 2025' },
  { id: 'P002', patientName: 'Sophia Martinez', gender: 'Female', department: 'Cardiology', departmentColor: 'info', lastVisit: '25 May 2025' },
  { id: 'P003', patientName: 'Liam Johnson', gender: 'Male', department: 'Dermatology', departmentColor: 'teal', lastVisit: '26 May 2025' },
  { id: 'P004', patientName: 'Emma Thompson', gender: 'Female', department: 'ENT Surgery', departmentColor: 'purple', lastVisit: '26 May 2025' },
  { id: 'P005', patientName: 'Noah Williams', gender: 'Male', department: 'Radiology', departmentColor: 'info', lastVisit: '27 May 2025' },
];

export const mockLatestAppointments: Appointment[] = [
  { id: 'APT-001', patientId: 'P-001', patientName: 'James Anderson', patientAvatar: undefined, sessionType: 'Visit', doctorName: 'Dr. William Harrison', doctorAvatar: undefined, status: 'Completed', dateTime: '25 May 2025, 10:00 AM', department: 'Urology' },
  { id: 'APT-002', patientId: 'P-002', patientName: 'Sophia Martinez', patientAvatar: undefined, sessionType: 'Consultation', doctorName: 'Dr. Victoria Adams', doctorAvatar: undefined, status: 'Inprogress', dateTime: '25 May 2025, 11:30 AM', department: 'Neurology' },
  { id: 'APT-003', patientId: 'P-003', patientName: 'Liam Johnson', patientAvatar: undefined, sessionType: 'Visit', doctorName: 'Dr. Jonathan Bennett', doctorAvatar: undefined, status: 'Completed', dateTime: '26 May 2025, 09:00 AM', department: 'Dermatology' },
  { id: 'APT-004', patientId: 'P-004', patientName: 'Emma Thompson', patientAvatar: undefined, sessionType: 'Consultation', doctorName: 'Dr. Natalie Brooks', doctorAvatar: undefined, status: 'Inprogress', dateTime: '26 May 2025, 02:00 PM', department: 'Orthopedics' },
  { id: 'APT-005', patientId: 'P-005', patientName: 'Noah Williams', patientAvatar: undefined, sessionType: 'Visit', doctorName: 'Dr. Samuel Reed', doctorAvatar: undefined, status: 'Completed', dateTime: '27 May 2025, 03:30 PM', department: 'Radiology' },
  { id: 'APT-006', patientId: 'P-006', patientName: 'Olivia Brown', patientAvatar: undefined, sessionType: 'Consultation', doctorName: 'Dr. William Harrison', doctorAvatar: undefined, status: 'Completed', dateTime: '27 May 2025, 04:00 PM', department: 'Cardiology' },
  { id: 'APT-007', patientId: 'P-007', patientName: 'William Davis', patientAvatar: undefined, sessionType: 'Visit', doctorName: 'Dr. Victoria Adams', doctorAvatar: undefined, status: 'Inprogress', dateTime: '28 May 2025, 10:00 AM', department: 'Neurology' },
  { id: 'APT-008', patientId: 'P-008', patientName: 'Ava Wilson', patientAvatar: undefined, sessionType: 'Visit', doctorName: 'Dr. Jonathan Bennett', doctorAvatar: undefined, status: 'Completed', dateTime: '28 May 2025, 11:00 AM', department: 'Dermatology' },
  { id: 'APT-009', patientId: 'P-009', patientName: 'Benjamin Moore', patientAvatar: undefined, sessionType: 'Consultation', doctorName: 'Dr. Natalie Brooks', doctorAvatar: undefined, status: 'Inprogress', dateTime: '29 May 2025, 09:30 AM', department: 'Orthopedics' },
  { id: 'APT-010', patientId: 'P-010', patientName: 'Charlotte Taylor', patientAvatar: undefined, sessionType: 'Visit', doctorName: 'Dr. Samuel Reed', doctorAvatar: undefined, status: 'Completed', dateTime: '29 May 2025, 02:30 PM', department: 'Urology' },
];
