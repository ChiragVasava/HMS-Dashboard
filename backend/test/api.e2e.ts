import 'dotenv/config';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaClient, Prisma } from '@prisma/client';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/setup-app';
import { dateRange, previousRange } from '../src/common/date-range';

jest.setTimeout(30000);
const prisma = new PrismaClient();
let app: INestApplication, base: string, tokenA: string, tokenB: string, hospitalA: string, hospitalB: string, userA: string;
const today = new Date().toISOString().slice(0, 10);
const from = new Date(new Date(today).getTime() - 59 * 86400000).toISOString().slice(0, 10);
const dates = `from=${from}&to=${today}`;
const endpoints = ['dashboard/summary', 'dashboard/patient-stats', 'dashboard/gender-split', 'dashboard/top-departments', 'appointments', 'doctors', 'appointments/requests', 'patients/reports', 'patients/records'];
async function request(path: string, token?: string, method = 'GET', body?: unknown) {
  const response = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  return { status: response.status, body: await response.json() };
}
beforeAll(async () => {
  if (process.env.NODE_ENV === 'production') throw new Error('Integration tests must use a development/test database');
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = module.createNestApplication({ logger: false });
  setupApp(app); await app.listen(0, '127.0.0.1');
  base = await app.getUrl() + '/api/v1/';
  const a = await request('auth/login', undefined, 'POST', { email: 'admin.a@hms360.local', password: 'HMS360-Demo-Password!' });
  const b = await request('auth/login', undefined, 'POST', { email: 'admin.b@hms360.local', password: 'HMS360-Demo-Password!' });
  expect(a.status).toBe(200); expect(b.status).toBe(200);
  tokenA = a.body.access_token; tokenB = b.body.access_token;
  hospitalA = a.body.user.hospitalId; hospitalB = b.body.user.hospitalId; userA = a.body.user.id;
});
afterAll(async () => { await app?.close(); await prisma.$disconnect(); });

describe('authentication and real PostgreSQL isolation', () => {
  it('logs in both admins and never serializes password hashes', async () => {
    expect(hospitalA).not.toBe(hospitalB);
    const me = await request('auth/me', tokenA);
    expect(me.status).toBe(200); expect(me.body.hospitalId).toBe(hospitalA); expect(JSON.stringify(me.body)).not.toContain('password');
  });
  it('rejects invalid credentials', async () => expect((await request('auth/login', undefined, 'POST', { email: 'admin.a@hms360.local', password: 'incorrect-password' })).status).toBe(401));
  it.each(endpoints)('protects %s without JWT', async path => expect((await request(path + '?' + dates)).status).toBe(401));
  it('rejects invalid signatures and expired tokens', async () => {
    const jwt = new JwtService({ secret: process.env.JWT_SECRET });
    const expired = jwt.sign({ sub: userA, hospitalId: hospitalA, role: 'ADMIN' }, { expiresIn: -1 });
    expect((await request('doctors?' + dates, expired)).status).toBe(401);
    expect((await request('doctors?' + dates, 'invalid-token')).status).toBe(401);
  });
  it('checks live disabled users and rejects their existing tokens and login', async () => {
    await prisma.user.update({ where: { id: userA }, data: { isActive: false } });
    try {
      expect((await request('auth/me', tokenA)).status).toBe(401);
      expect((await request('auth/login', undefined, 'POST', { email: 'admin.a@hms360.local', password: 'HMS360-Demo-Password!' })).status).toBe(401);
    } finally { await prisma.user.update({ where: { id: userA }, data: { isActive: true } }); }
  });
  it.each(endpoints)('serves %s from both authenticated hospitals', async path => {
    expect((await request(path + '?' + dates, tokenA)).status).toBe(200);
    expect((await request(path + '?' + dates, tokenB)).status).toBe(200);
  });
  it('isolates records and URL ids, and rejects a query tenant override', async () => {
    const a = await request('appointments?' + dates, tokenA);
    const b = await request('appointments?' + dates, tokenB);
    expect(a.body.data.every((row: { patientId: string }) => row.patientId.startsWith('HMS-A'))).toBe(true);
    expect(b.body.data.every((row: { patientId: string }) => row.patientId.startsWith('HMS-B'))).toBe(true);
    expect((await request(`appointments/${b.body.data[0].id}?${dates}`, tokenA)).status).toBe(404);
    expect((await request(`appointments/${b.body.data[0].id}/decision`, tokenA, 'PATCH', { action: 'approve' })).status).toBe(404);
    expect((await request(`appointments?${dates}&hospitalId=${hospitalB}`, tokenA)).status).toBe(400);
    expect((await request(`appointments?${dates}`, tokenA)).body.total).toBe(300);
  });
  it('rejects forged tenant claims even with a valid signature', async () => {
    const token = new JwtService({ secret: process.env.JWT_SECRET }).sign({ sub: userA, hospitalId: hospitalB, role: 'ADMIN' }, { expiresIn: 300 });
    expect((await request('auth/me', token)).status).toBe(401);
  });
  it('denies administrator data to an authenticated doctor', async () => {
    const doctor = await request('auth/login', undefined, 'POST', { email: 'hms-a.doctor1@hms360.local', password: 'HMS360-Demo-Password!' });
    expect(doctor.status).toBe(200);
    expect((await request('dashboard/summary?' + dates, doctor.body.access_token)).status).toBe(403);
  });
  it('enforces composite tenant foreign keys in PostgreSQL and rolls back', async () => {
    const b = await prisma.patient.findFirstOrThrow({ where: { hospitalId: hospitalB } });
    const a = await prisma.appointment.findFirstOrThrow({ where: { hospitalId: hospitalA } });
    await expect(prisma.$transaction(async tx => {
      await tx.appointment.update({ where: { id: a.id }, data: { patientId: b.id } });
      throw new Error('Force rollback if constraint unexpectedly absent');
    })).rejects.toMatchObject({ code: 'P2003' });
    expect((await prisma.appointment.findUniqueOrThrow({ where: { id: a.id } })).patientId).toBe(a.patientId);
  });
});

describe('validation, pagination and calculations', () => {
  it.each(['from=2026-02-30&to=2026-03-01', 'from=2026-12-02&to=2026-12-01', 'from=bad&to=bad', 'from=2026-01-01', dates + '&page=0', dates + '&page=1.5', dates + '&limit=101', dates + '&status=invalid'])('rejects invalid query %s', async query => expect((await request('appointments?' + query, tokenA)).status).toBe(400));
  it.each(endpoints)('validates date inputs on %s', async path => expect((await request(path + '?from=2026-02-30&to=2026-03-01', tokenA)).status).toBe(400));
  it('paginates without overlap and filters status', async () => {
    const first = (await request('appointments?' + dates + '&page=1&limit=5', tokenA)).body;
    const second = (await request('appointments?' + dates + '&page=2&limit=5', tokenA)).body;
    expect(first.data).toHaveLength(5); expect(second.data).toHaveLength(5);
    expect(first.data.some((a: { id: string }) => second.data.some((b: { id: string }) => a.id === b.id))).toBe(false);
    const completed = (await request('appointments?' + dates + '&status=Completed&limit=100', tokenA)).body;
    expect(completed.data.every((a: { status: string }) => a.status === 'Completed')).toBe(true);
    expect(completed.total).toBe(await prisma.appointment.count({ where: { hospitalId: hospitalA, status: 'COMPLETED' } }));
  });
  it('includes the entire end date and no outside dates', async () => {
    const result = (await request(`appointments?from=${today}&to=${today}&limit=100`, tokenA)).body;
    const count = await prisma.appointment.count({ where: { hospitalId: hospitalA, scheduledAt: { gte: new Date(today), lt: new Date(new Date(today).getTime() + 86400000) } } });
    expect(result.total).toBe(count); expect(count).toBeGreaterThan(0);
  });
  it('returns actual gender shares without fabricated capacity', async () => {
    const gender = (await request('dashboard/gender-split?' + dates, tokenA)).body;
    expect(gender.total).toBe(150); expect(gender.male.percent + gender.female.percent).toBeCloseTo(100);
    expect(gender.totalPercent).toBeUndefined();
    expect(gender.male.count).toBe(await prisma.patient.count({ where: { hospitalId: hospitalA, gender: 'MALE' } }));
  });
  it('computes department money independently without join multiplication', async () => {
    const top = (await request('dashboard/top-departments?' + dates, tokenA)).body;
    const paid = await prisma.transaction.aggregate({ where: { hospitalId: hospitalA, status: 'PAID', currency: 'USD' }, _sum: { amount: true } });
    expect(top.revenueGenerated).toBe(Number(paid._sum.amount)); expect(top.totalAppointments).toBe(300);
    expect(top.departments.reduce((sum: number, d: { revenue: number }) => sum + d.revenue, 0)).toBeCloseTo(top.revenueGenerated);
    for (const d of top.departments) {
      const money = await prisma.transaction.aggregate({ where: { hospitalId: hospitalA, departmentId: d.id, status: 'PAID', currency: 'USD' }, _sum: { amount: true } });
      expect(d.revenue).toBe(Number(money._sum.amount));
    }
  });
  it('matches an independent SQL historical-first-appointment oracle', async () => {
    const start = new Date(new Date(today).getTime() - 6 * 86400000);
    const end = new Date(new Date(today).getTime() + 86400000);
    const rows = await prisma.$queryRaw<{ day: string; newCount: bigint; oldCount: bigint }[]>(Prisma.sql`
      WITH firsts AS (SELECT "patientId", MIN("scheduledAt")::date AS first_day FROM "Appointment" WHERE "hospitalId"=${hospitalA} AND status <> 'CANCELLED' GROUP BY "patientId"),
      daily AS (SELECT DISTINCT a."patientId", a."scheduledAt"::date AS day, f.first_day FROM "Appointment" a JOIN firsts f USING ("patientId") WHERE a."hospitalId"=${hospitalA} AND a.status <> 'CANCELLED' AND a."scheduledAt">=${start} AND a."scheduledAt"<${end})
      SELECT day::text, COUNT(*) FILTER (WHERE first_day=day) AS "newCount", COUNT(*) FILTER (WHERE first_day<day) AS "oldCount" FROM daily GROUP BY day ORDER BY day`);
    const stats = (await request(`dashboard/patient-stats?from=${start.toISOString().slice(0,10)}&to=${today}`, tokenA)).body;
    expect(stats.daily).toHaveLength(7);
    for (const row of rows) expect(stats.daily.find((d: {date: string}) => d.date === row.day)).toEqual({ date: row.day, newPatients: Number(row.newCount), oldPatients: Number(row.oldCount) });
    expect(stats.daily.some((d: { oldPatients: number }) => d.oldPatients > 0)).toBe(true);
  });
  it('matches independent summary aggregates for both equal periods', async () => {
    const range = dateRange(new Date(new Date(today).getTime() - 6 * 86400000), today);
    const previous = previousRange(range);
    const current = (await request(`dashboard/summary?from=${range.from.toISOString().slice(0,10)}&to=${today}`, tokenA)).body;
    const rows = await prisma.appointment.findMany({ where: { hospitalId: hospitalA } });
    const inCurrent = rows.filter(a => a.scheduledAt >= range.from && a.scheduledAt < range.endExclusive);
    const inPrevious = rows.filter(a => a.scheduledAt >= previous.from && a.scheduledAt < previous.endExclusive);
    expect(current.appointments).toBe(inCurrent.length);
    expect(current.changes.appointments).toBe(Number(((inCurrent.length - inPrevious.length) / inPrevious.length * 100).toFixed(2)));
    expect(current.trends.appointments.reduce((sum: number, d: { v: number }) => sum + d.v, 0)).toBe(current.appointments);
  });
  it('handles empty periods and zero baselines honestly', async () => {
    const query = '?from=2000-01-01&to=2000-01-03';
    const summary = (await request('dashboard/summary' + query, tokenA)).body;
    expect(summary.allPatients).toBe(0); expect(summary.transactions).toBe(0); expect(summary.changes.appointments).toBe(0);
    const stats = (await request('dashboard/patient-stats' + query, tokenA)).body;
    expect(stats.daily).toHaveLength(3); expect(stats.totalPatients).toBe(0);
    expect((await request('doctors' + query, tokenA)).body).toEqual([]);
    expect((await request('dashboard/gender-split' + query, tokenA)).body.male.percent).toBe(0);
  });
  it('persists decisions, rejects repeated transitions and restores synthetic fixture', async () => {
    const original = await prisma.appointment.findFirstOrThrow({ where: { hospitalId: hospitalA, status: 'REQUESTED' } });
    const visit = await prisma.visit.findUnique({ where: { appointmentId: original.id } });
    try {
      expect((await request(`appointments/${original.id}/decision`, tokenA, 'PATCH', { action: 'approve' })).status).toBe(200);
      expect((await prisma.appointment.findUniqueOrThrow({ where: { id: original.id } })).status).toBe('CONFIRMED');
      expect((await request(`appointments/${original.id}/decision`, tokenA, 'PATCH', { action: 'reject' })).status).toBe(409);
      await prisma.appointment.update({ where: { id: original.id }, data: { status: 'REQUESTED' } });
      expect((await request(`appointments/${original.id}/decision`, tokenA, 'PATCH', { action: 'reject' })).status).toBe(200);
      expect((await prisma.appointment.findUniqueOrThrow({ where: { id: original.id } })).status).toBe('CANCELLED');
      if (visit) expect((await prisma.visit.findUniqueOrThrow({ where: { id: visit.id } })).status).toBe('CANCELLED');
    } finally {
      await prisma.appointment.update({ where: { id: original.id }, data: { status: original.status, updatedAt: original.updatedAt } });
      if (visit) await prisma.visit.update({ where: { id: visit.id }, data: { status: visit.status } });
    }
  });
  it('publishes Swagger with all six mandatory data routes', async () => {
    const result = await fetch(base.replace('/v1/', '/docs-json')).then(r => r.json()) as { paths: Record<string, unknown> };
    for (const path of endpoints.slice(0, 6)) expect(result.paths['/api/v1/' + path]).toBeDefined();
  });
});
