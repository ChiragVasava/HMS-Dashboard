import { PrismaClient, UserRole, Gender, AppointmentStatus, VisitStatus, PaymentStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();
const password = 'HMS360-Demo-Password!';

async function seedHospital(input: { code: string; name: string; adminEmail: string }) {
  const hospital = await prisma.hospital.upsert({ where: { code: input.code }, update: { name: input.name }, create: { code: input.code, name: input.name, address: 'India', phone: '+91 00000 00000' } });
  const hash = await bcrypt.hash(password, 12);
  const admin = await prisma.user.upsert({ where: { email: input.adminEmail }, update: { hospitalId: hospital.id, passwordHash: hash }, create: { hospitalId: hospital.id, email: input.adminEmail, passwordHash: hash, name: 'Admin User', role: UserRole.ADMIN } });
  const departments = await Promise.all(['Cardiology', 'Neurology', 'Urology', 'Radiology'].map((name, index) => prisma.department.upsert({ where: { hospitalId_code: { hospitalId: hospital.id, code: `D${index + 1}` } }, update: { name }, create: { hospitalId: hospital.id, code: `D${index + 1}`, name } })));
  const doctorUsers = await Promise.all(['William Harrison', 'Victoria Adams'].map((name, index) => prisma.user.upsert({ where: { email: `${input.code.toLowerCase()}.doctor${index + 1}@hms360.local` }, update: { hospitalId: hospital.id }, create: { hospitalId: hospital.id, email: `${input.code.toLowerCase()}.doctor${index + 1}@hms360.local`, passwordHash: hash, name: `Dr. ${name}`, role: UserRole.DOCTOR } })));
  const doctors = await Promise.all(doctorUsers.map((user, index) => prisma.doctor.upsert({ where: { userId: user.id }, update: { hospitalId: hospital.id, departmentId: departments[index].id }, create: { hospitalId: hospital.id, userId: user.id, departmentId: departments[index].id, licenseNumber: `${input.code}-LIC-${index + 1}`, specialty: departments[index].name } })));
  const patients = await Promise.all(['Aarav Patel', 'Maya Shah', 'Rohan Mehta', 'Isha Desai', 'Kabir Joshi'].map(async (fullName, index) => { const [firstName, lastName] = fullName.split(' '); return prisma.patient.upsert({ where: { hospitalId_patientNumber: { hospitalId: hospital.id, patientNumber: `${input.code}-P-${String(index + 1).padStart(3, '0')}` } }, update: {}, create: { hospitalId: hospital.id, patientNumber: `${input.code}-P-${String(index + 1).padStart(3, '0')}`, firstName, lastName, gender: index % 2 ? Gender.FEMALE : Gender.MALE, departmentId: departments[index % departments.length].id, phone: `+91 90000 0000${index}` } }); }));
  const start = new Date('2025-05-25T09:00:00.000Z');
  for (let index = 0; index < patients.length; index++) { const appointment = await prisma.appointment.upsert({ where: { id: `${hospital.id}-appointment-${index + 1}` }, update: {}, create: { id: `${hospital.id}-appointment-${index + 1}`, hospitalId: hospital.id, patientId: patients[index].id, doctorId: doctors[index % doctors.length].id, departmentId: departments[index % departments.length].id, scheduledAt: new Date(start.getTime() + index * 86400000), sessionType: index % 2 ? 'Consultation' : 'Visit', status: index < 2 ? AppointmentStatus.REQUESTED : AppointmentStatus.CONFIRMED } }); if (index < 3) await prisma.visit.upsert({ where: { appointmentId: appointment.id }, update: {}, create: { hospitalId: hospital.id, appointmentId: appointment.id, patientId: patients[index].id, doctorId: doctors[index % doctors.length].id, status: index === 2 ? VisitStatus.COMPLETED : VisitStatus.WAITING } }); }
  await prisma.transaction.upsert({ where: { id: `${hospital.id}-transaction-1` }, update: {}, create: { id: `${hospital.id}-transaction-1`, hospitalId: hospital.id, patientId: patients[0].id, amount: 2512.32, status: PaymentStatus.PAID, description: 'Consultation revenue' } });
  return { hospital, admin };
}

async function main() { const a = await seedHospital({ code: 'HMS-A', name: 'HMS 360 City Hospital', adminEmail: 'admin.a@hms360.local' }); const b = await seedHospital({ code: 'HMS-B', name: 'HMS 360 Central Hospital', adminEmail: 'admin.b@hms360.local' }); console.log(`Seeded ${a.hospital.code} and ${b.hospital.code}`); console.log(`Demo password: ${password}`); }
main().catch(console.error).finally(() => prisma.$disconnect());
