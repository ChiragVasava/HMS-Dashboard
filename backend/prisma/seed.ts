import 'dotenv/config';
import { PrismaClient, Prisma, AppointmentStatus, Gender, PaymentStatus, VisitStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();
const DAY = 86_400_000;
const demoPassword = 'HMS360-Demo-Password!';
const anchor = new Date(process.env.SEED_DATE ?? new Date().toISOString().slice(0, 10));
if (!Number.isFinite(anchor.getTime())) throw new Error('Invalid SEED_DATE');
anchor.setUTCHours(0, 0, 0, 0);
const atDay = (day: number, hour = 10) => new Date(anchor.getTime() + (day - 59) * DAY + hour * 3_600_000);
const names = ['Aarav', 'Maya', 'Rohan', 'Isha', 'Kabir', 'Anaya', 'Dev', 'Diya', 'Arjun', 'Meera'];
const departmentNames = ['Cardiology', 'Neurology', 'Urology', 'Radiology', 'Dermatology', 'Orthopedics'];

async function seedHospital(tx: Prisma.TransactionClient, code: string, suffix: string, offset: number, passwordHash: string) {
  const hospital = await tx.hospital.upsert({
    where: { code }, update: {},
    create: { id: code, code, name: offset ? 'HMS 360 Central Hospital' : 'HMS 360 City Hospital', address: 'Synthetic demo hospital, India' },
  });
  const hospitalId = hospital.id;
  const adminEmail = `admin.${suffix}@hms360.local`;
  const existing = await tx.user.findUnique({ where: { email: adminEmail } });
  const hash = existing && await bcrypt.compare(demoPassword, existing.passwordHash) ? existing.passwordHash : passwordHash;
  await tx.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash: hash, name: `${code} Administrator`, isActive: true, role: 'ADMIN' },
    create: { id: `${code}-admin`, hospitalId, email: adminEmail, passwordHash: hash, name: `${code} Administrator`, role: 'ADMIN', createdAt: atDay(0) },
  });
  const departments = [];
  for (let i = 0; i < 6; i++) {
    departments.push(await tx.department.upsert({
      where: { hospitalId_code: { hospitalId, code: `D${i + 1}` } }, update: { name: departmentNames[i] },
      create: { id: `${code}-department-${i + 1}`, hospitalId, code: `D${i + 1}`, name: departmentNames[i] },
    }));
  }
  const doctors = [];
  for (let i = 0; i < 15; i++) {
    const email = `${code.toLowerCase()}.doctor${i + 1}@hms360.local`;
    const user = await tx.user.upsert({
      where: { email }, update: { name: `Dr. ${names[i % 10]} ${code}-${i + 1}` },
      create: { id: `${code}-doctor-user-${i + 1}`, hospitalId, email, name: `Dr. ${names[i % 10]} ${code}-${i + 1}`, passwordHash, role: 'DOCTOR', createdAt: atDay(0) },
    });
    const data = { hospitalId, userId: user.id, departmentId: departments[i % 6].id, licenseNumber: `${code}-LIC-${i + 1}`, specialty: departmentNames[i % 6], available: (i + offset) % 3 !== 0 };
    doctors.push(await tx.doctor.upsert({ where: { userId: user.id }, update: data, create: { id: `${code}-doctor-${i + 1}`, ...data } }));
  }
  const patients = [];
  for (let i = 0; i < 150; i++) {
    const patientNumber = `${code}-P-${String(i + 1).padStart(3, '0')}`;
    const data = {
      hospitalId, patientNumber, firstName: names[(i + offset) % 10], lastName: `${code} Demo ${i + 1}`,
      gender: (i + offset) % 5 < (offset ? 2 : 3) ? Gender.MALE : Gender.FEMALE,
      departmentId: departments[i % 6].id, createdAt: atDay(0, 0),
    };
    patients.push(await tx.patient.upsert({
      where: { hospitalId_patientNumber: { hospitalId, patientNumber } }, update: data,
      create: { id: `${code}-patient-${i + 1}`, ...data },
    }));
  }
  for (let i = 0; i < 300; i++) {
    const p = i % 150;
    const firstDay = (p * 7 + offset * 3) % 60;
    const day = i < 150 || p % 15 === 0 ? firstDay : Math.min(59, firstDay + 7 + p % 10);
    const doctor = doctors[(p + offset) % 15];
    const status: AppointmentStatus = i < 150 ? 'COMPLETED' : (['REQUESTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const)[(i + offset) % 4];
    const scheduledAt = atDay(day, 9 + i % 8);
    const id = `${hospitalId}-appointment-${i + 1}`; // preserves original five IDs
    const data = { hospitalId, patientId: patients[p].id, doctorId: doctor.id, departmentId: doctor.departmentId, scheduledAt, sessionType: i % 2 ? 'Consultation' : 'Visit', status, createdAt: scheduledAt };
    await tx.appointment.upsert({ where: { id }, update: data, create: { id, ...data } });
    const visitStatus: VisitStatus = status === 'COMPLETED' ? 'COMPLETED' : status === 'CANCELLED' ? 'CANCELLED' : status === 'CONFIRMED' ? 'IN_PROGRESS' : 'WAITING';
    const visit = { hospitalId, appointmentId: id, patientId: patients[p].id, doctorId: doctor.id, status: visitStatus, checkedInAt: scheduledAt, completedAt: status === 'COMPLETED' ? new Date(scheduledAt.getTime() + 1_800_000) : null, notes: 'Synthetic demonstration encounter; not a medical record.' };
    await tx.visit.upsert({ where: { appointmentId: id }, update: visit, create: { id: `${code}-visit-${i + 1}`, ...visit } });
    const transaction = {
      hospitalId, patientId: patients[p].id, departmentId: doctor.departmentId,
      amount: new Prisma.Decimal(5000 + (i % 17) * 325 + offset * 725).div(100), currency: 'USD',
      status: (status === 'CANCELLED' ? 'REFUNDED' : status === 'REQUESTED' ? 'PENDING' : 'PAID') as PaymentStatus,
      description: 'Synthetic consultation payment', createdAt: scheduledAt,
    };
    await tx.transaction.upsert({ where: { id: `${hospitalId}-transaction-${i + 1}` }, update: transaction, create: { id: `${hospitalId}-transaction-${i + 1}`, ...transaction } });
    if (i < 60) {
      const report = { hospitalId, patientId: patients[p].id, testType: ['Hemoglobin', 'X Ray', 'MRI Scan', 'Blood test', 'CT Scan'][i % 5], result: 'Synthetic demo metadata only. No clinical result or document.', reportUrl: null, reportedAt: scheduledAt };
      await tx.patientReport.upsert({ where: { id: `${code}-report-${i + 1}` }, update: report, create: { id: `${code}-report-${i + 1}`, ...report } });
    }
  }
}

async function main() {
  if (process.env.NODE_ENV === 'production') throw new Error('Demo seeding is disabled in production');
  const hash = await bcrypt.hash(demoPassword, 12);
  await prisma.$transaction(async tx => {
    await seedHospital(tx, 'HMS-A', 'a', 0, hash);
    await seedHospital(tx, 'HMS-B', 'b', 1, hash);
  }, { timeout: 120_000 });
  const counts = await prisma.hospital.findMany({ where: { code: { in: ['HMS-A', 'HMS-B'] } }, select: { code: true, _count: { select: { users: true, patients: true, doctors: true, departments: true, appointments: true, visits: true, reports: true, transactions: true } } }, orderBy: { code: 'asc' } });
  console.log(JSON.stringify({ anchor: anchor.toISOString().slice(0, 10), hospitals: counts }, null, 2));
}
main().catch(error => { console.error(error.message); process.exitCode = 1; }).finally(() => prisma.$disconnect());
