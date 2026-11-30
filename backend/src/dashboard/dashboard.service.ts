import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AppointmentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { DateRange, daysInRange, percentageChange, previousRange } from '../common/date-range';
import { patientStatistics } from '../common/patient-statistics';
import { AppointmentQuery } from '../common/query.dto';

const palette = ['#1976D2', '#6A1B9A', '#09800F', '#CC25B0', '#00796B', '#E65100'];
const timeWhere = (r: DateRange) => ({ gte: r.from, lt: r.endExclusive });
const fullName = (p: { firstName: string; lastName: string }) => `${p.firstName} ${p.lastName}`;
const dayText = (d: Date) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
const timeText = (d: Date) => d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
const sumMoney = (rows: { amount: Prisma.Decimal }[]) => rows.reduce((total, row) => total.add(row.amount), new Prisma.Decimal(0)).toNumber();
const percent = (count: number, total: number) => total ? Number((count * 100 / total).toFixed(2)) : 0;
const labels: Record<AppointmentStatus, string> = { REQUESTED: 'Pending', CONFIRMED: 'Confirmed', COMPLETED: 'Completed', CANCELLED: 'Cancelled' };

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(hospitalId: string, range: DateRange) {
    const previous = previousRange(range);
    const [appointments, transactions] = await Promise.all([
      this.prisma.appointment.findMany({ where: { hospitalId, scheduledAt: { gte: previous.from, lt: range.endExclusive } }, select: { patientId: true, doctorId: true, scheduledAt: true, status: true } }),
      this.prisma.transaction.findMany({ where: { hospitalId, status: 'PAID', currency: 'USD', createdAt: { gte: previous.from, lt: range.endExclusive } }, select: { createdAt: true, amount: true } }),
    ]);
    const metrics = (start: Date, end: Date) => {
      const rows = appointments.filter(a => a.scheduledAt >= start && a.scheduledAt < end);
      const qualifying = rows.filter(a => a.status !== 'CANCELLED');
      return {
        allPatients: new Set(qualifying.map(a => a.patientId)).size,
        appointments: rows.length,
        totalDoctors: new Set(qualifying.map(a => a.doctorId)).size,
        transactions: sumMoney(transactions.filter(t => t.createdAt >= start && t.createdAt < end)),
      };
    };
    const current = metrics(range.from, range.endExclusive);
    const old = metrics(previous.from, previous.endExclusive);
    const changes = {
      allPatients: percentageChange(current.allPatients, old.allPatients),
      appointments: percentageChange(current.appointments, old.appointments),
      totalDoctors: percentageChange(current.totalDoctors, old.totalDoctors),
      transactions: percentageChange(current.transactions, old.transactions),
    };
    const daily = daysInRange(range).map(date => ({ date, ...metrics(new Date(date), new Date(new Date(date).getTime() + 86400000)) }));
    return { ...current, changes, currency: 'USD', trends: {
      allPatients: daily.map(d => ({ v: d.allPatients })),
      appointments: daily.map(d => ({ v: d.appointments })),
      totalDoctors: daily.map(d => ({ v: d.totalDoctors })),
      transactions: daily.map(d => ({ v: d.transactions })),
    } };
  }

  async patientStats(hospitalId: string, range: DateRange) {
    const appointments = await this.prisma.appointment.findMany({
      where: { hospitalId, status: { not: 'CANCELLED' }, scheduledAt: timeWhere(range) }, select: { patientId: true, scheduledAt: true },
    });
    const ids = [...new Set(appointments.map(a => a.patientId))];
    const history = ids.length ? await this.prisma.appointment.groupBy({
      by: ['patientId'], where: { hospitalId, patientId: { in: ids }, status: { not: 'CANCELLED' } }, _min: { scheduledAt: true },
    }) : [];
    return patientStatistics(range, appointments, new Map(history.flatMap(h => h._min.scheduledAt ? [[h.patientId, h._min.scheduledAt] as const] : [])));
  }

  async genderSplit(hospitalId: string, range: DateRange) {
    const population = async (r: DateRange) => this.prisma.patient.findMany({
      where: { hospitalId, appointments: { some: { hospitalId, status: { not: 'CANCELLED' }, scheduledAt: timeWhere(r) } } },
      select: { gender: true },
    });
    const [current, previous] = await Promise.all([population(range), population(previousRange(range))]);
    const group = (gender: string | null) => {
      const count = current.filter(p => p.gender === gender).length;
      const share = percent(count, current.length);
      return { count, percent: share, change: Number((share - percent(previous.filter(p => p.gender === gender).length, previous.length)).toFixed(2)) };
    };
    return { total: current.length, male: group('MALE'), female: group('FEMALE'), other: group('OTHER'), unknown: group(null) };
  }

  async topDepartments(hospitalId: string, range: DateRange) {
    const [departments, counts, money] = await Promise.all([
      this.prisma.department.findMany({ where: { hospitalId }, orderBy: { code: 'asc' } }),
      this.prisma.appointment.groupBy({ by: ['departmentId'], where: { hospitalId, scheduledAt: timeWhere(range) }, _count: { _all: true } }),
      this.prisma.transaction.groupBy({ by: ['departmentId'], where: { hospitalId, status: 'PAID', currency: 'USD', createdAt: timeWhere(range) }, _sum: { amount: true } }),
    ]);
    const rows = departments.map((d, i) => ({
      id: d.id, name: d.name, color: palette[i % palette.length],
      count: counts.find(c => c.departmentId === d.id)?._count._all ?? 0,
      revenue: Number(money.find(m => m.departmentId === d.id)?._sum.amount ?? 0),
    }));
    const total = money.reduce((sum, m) => sum.add(m._sum.amount ?? 0), new Prisma.Decimal(0)).toNumber();
    return { departments: rows.filter(d => d.count > 0 || d.revenue > 0), totalAppointments: counts.reduce((sum, c) => sum + c._count._all, 0), revenueGenerated: total, unattributedRevenue: Number(money.find(m => m.departmentId === null)?._sum.amount ?? 0), currency: 'USD' };
  }

  private appointmentWhere(hospitalId: string, range: DateRange, status?: string): Prisma.AppointmentWhereInput {
    const base: Prisma.AppointmentWhereInput = { hospitalId, scheduledAt: timeWhere(range) };
    if (status === 'Inprogress') return { ...base, status: 'CONFIRMED', visit: { is: { status: 'IN_PROGRESS' } } };
    if (status === 'Confirmed') return { ...base, status: 'CONFIRMED', NOT: { visit: { is: { status: 'IN_PROGRESS' } } } };
    const map: Record<string, AppointmentStatus> = { Pending: 'REQUESTED', Completed: 'COMPLETED', Cancelled: 'CANCELLED' };
    return status && map[status] ? { ...base, status: map[status] } : base;
  }
  private readonly appointmentInclude = { patient: true, doctor: { include: { user: { select: { name: true } } } }, department: true, visit: true } satisfies Prisma.AppointmentInclude;

  private appointmentDto(a: Prisma.AppointmentGetPayload<{ include: DashboardService['appointmentInclude'] }>) {
    return {
      id: a.id, patientId: a.patient.patientNumber, patientName: fullName(a.patient), doctorName: a.doctor.user.name,
      sessionType: a.sessionType, department: a.department.name,
      status: a.status === 'CONFIRMED' && a.visit?.status === 'IN_PROGRESS' ? 'Inprogress' : labels[a.status],
      dateTime: `${dayText(a.scheduledAt)}, ${timeText(a.scheduledAt)} UTC`, scheduledAt: a.scheduledAt.toISOString(),
    };
  }
  async appointments(hospitalId: string, range: DateRange, query: AppointmentQuery) {
    const where = this.appointmentWhere(hospitalId, range, query.status);
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.appointment.findMany({ where, include: this.appointmentInclude, orderBy: [{ scheduledAt: 'desc' }, { id: 'asc' }], skip: (query.page - 1) * query.limit, take: query.limit }),
      this.prisma.appointment.count({ where }),
    ], { isolationLevel: 'RepeatableRead' });
    return { data: rows.map(row => this.appointmentDto(row)), total, page: query.page, limit: query.limit };
  }
  async appointment(hospitalId: string, id: string, range: DateRange) {
    const row = await this.prisma.appointment.findFirst({ where: { id, hospitalId, scheduledAt: timeWhere(range) }, include: this.appointmentInclude });
    if (!row) throw new NotFoundException('Appointment not found');
    return this.appointmentDto(row);
  }
  async requests(hospitalId: string, range: DateRange) {
    const rows = await this.prisma.appointment.findMany({
      where: { hospitalId, status: 'REQUESTED', scheduledAt: timeWhere(range) },
      include: { patient: true, department: true }, orderBy: [{ scheduledAt: 'desc' }, { id: 'asc' }], take: 5,
    });
    return rows.map(a => ({ id: a.id, patientName: fullName(a.patient), date: dayText(a.scheduledAt), time: timeText(a.scheduledAt) + ' UTC', department: a.department.name }));
  }
  async decide(hospitalId: string, id: string, action: 'approve' | 'reject') {
    return this.prisma.$transaction(async tx => {
      const row = await tx.appointment.findFirst({ where: { id, hospitalId } });
      if (!row) throw new NotFoundException('Appointment not found');
      const status = action === 'approve' ? 'CONFIRMED' : 'CANCELLED';
      const result = await tx.appointment.updateMany({ where: { id, hospitalId, status: 'REQUESTED' }, data: { status } });
      if (!result.count) throw new ConflictException('Only pending requests can be approved or rejected');
      await tx.visit.updateMany({ where: { hospitalId, appointmentId: id }, data: { status: action === 'approve' ? 'WAITING' : 'CANCELLED' } });
      return { id, status: labels[status] };
    });
  }
  async doctors(hospitalId: string, range: DateRange) {
    const rows = await this.prisma.doctor.findMany({
      where: { hospitalId, appointments: { some: { hospitalId, status: { not: 'CANCELLED' }, scheduledAt: timeWhere(range) } } },
      include: { department: true, user: { select: { name: true } } }, orderBy: { licenseNumber: 'asc' },
    });
    return rows.map(d => ({ id: d.id, name: d.user.name, specialty: d.specialty, department: d.department.name, status: d.available ? 'Available' : 'Unavailable', availabilityAsOf: 'current' }));
  }
  async reports(hospitalId: string, range: DateRange) {
    const rows = await this.prisma.patientReport.findMany({
      where: { hospitalId, reportedAt: timeWhere(range) }, include: { patient: true }, orderBy: [{ reportedAt: 'desc' }, { id: 'asc' }], take: 5,
    });
    return rows.map(r => ({ id: r.id, patientName: fullName(r.patient), testType: r.testType, date: dayText(r.reportedAt), iconColor: '#1F6DB2', iconBg: '#EBF2F9', downloadable: false }));
  }
  async records(hospitalId: string, range: DateRange) {
    const rows = await this.prisma.patient.findMany({
      where: { hospitalId, appointments: { some: { hospitalId, status: { not: 'CANCELLED' }, scheduledAt: timeWhere(range) } } },
      include: { appointments: { where: { hospitalId, status: { not: 'CANCELLED' }, scheduledAt: timeWhere(range) }, orderBy: [{ scheduledAt: 'desc' }, { id: 'asc' }], take: 1, include: { department: true } } },
      orderBy: { patientNumber: 'asc' }, take: 5,
    });
    return rows.map(p => ({ id: p.patientNumber, patientName: fullName(p), gender: p.gender === 'MALE' ? 'Male' : p.gender === 'FEMALE' ? 'Female' : p.gender === 'OTHER' ? 'Other' : 'Unknown', department: p.appointments[0].department.name, departmentColor: 'info', lastVisit: dayText(p.appointments[0].scheduledAt) }));
  }
}
