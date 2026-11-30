import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { dateRange, percentageChange } from '../common/date-range';

@Controller('v1/dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly prisma: PrismaService) {}
  private range(from?: string, to?: string) { return dateRange(from ?? new Date(Date.now() - 6 * 86400000), to ?? new Date()); }

  @Get('summary')
  async summary(@Req() req: any, @Query('from') from?: string, @Query('to') to?: string) {
    const range = this.range(from, to); const days = Math.max(1, Math.ceil((range.to.getTime() - range.from.getTime()) / 86400000) + 1); const previous = { from: new Date(range.from.getTime() - days * 86400000), to: new Date(range.from.getTime() - 1) }; const h = req.user.hospitalId;
    const [patients, appointments, doctors, transactions, oldPatients, oldAppointments, oldDoctors, oldTransactions] = await Promise.all([
      this.prisma.patient.count({ where: { hospitalId: h, createdAt: { gte: range.from, lte: range.to } } }), this.prisma.appointment.count({ where: { hospitalId: h, scheduledAt: { gte: range.from, lte: range.to } } }), this.prisma.doctor.count({ where: { hospitalId: h } }), this.prisma.transaction.aggregate({ where: { hospitalId: h, createdAt: { gte: range.from, lte: range.to } }, _sum: { amount: true } }),
      this.prisma.patient.count({ where: { hospitalId: h, createdAt: { gte: previous.from, lte: previous.to } } }), this.prisma.appointment.count({ where: { hospitalId: h, scheduledAt: { gte: previous.from, lte: previous.to } } }), this.prisma.doctor.count({ where: { hospitalId: h } }), this.prisma.transaction.aggregate({ where: { hospitalId: h, createdAt: { gte: previous.from, lte: previous.to } }, _sum: { amount: true } }),
    ]);
    const revenue = Number(transactions._sum.amount ?? 0); const oldRevenue = Number(oldTransactions._sum.amount ?? 0);
    return { allPatients: patients, appointments, totalDoctors: doctors, transactions: revenue, changes: { allPatients: percentageChange(patients, oldPatients), appointments: percentageChange(appointments, oldAppointments), totalDoctors: percentageChange(doctors, oldDoctors), transactions: percentageChange(revenue, oldRevenue) } };
  }

  @Get('patient-stats')
  async patientStats(@Req() req: any, @Query('from') from?: string, @Query('to') to?: string) { const range = this.range(from, to); const rows = await this.prisma.patient.findMany({ where: { hospitalId: req.user.hospitalId, createdAt: { lte: range.to } }, select: { createdAt: true } }); const daily = []; for (let day = new Date(range.from); day <= range.to; day.setUTCDate(day.getUTCDate() + 1)) { const start = new Date(day); const end = new Date(day); end.setUTCDate(end.getUTCDate() + 1); daily.push({ date: day.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' }), newPatients: rows.filter((r) => r.createdAt >= start && r.createdAt < end).length, oldPatients: rows.filter((r) => r.createdAt < start).length }); } return { totalPatients: rows.length, daily }; }

  @Get('top-departments')
  async topDepartments(@Req() req: any) { const departments = await this.prisma.department.findMany({ where: { hospitalId: req.user.hospitalId }, include: { _count: { select: { appointments: true } } }, orderBy: { name: 'asc' } }); const colors = ['#1976D2', '#6A1B9A', '#00796B', '#E65100', '#CC25B0', '#1F6DB2']; return { departments: departments.map((d, i) => ({ name: d.name, count: d._count.appointments, color: colors[i % colors.length] })), totalAppointments: departments.reduce((sum, d) => sum + d._count.appointments, 0), revenueGenerated: 0, appointmentsLastMonth: 0 }; }
}
