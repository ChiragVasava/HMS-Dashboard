export const DAY_MS = 86_400_000;
export type DateRange = { from: Date; to: Date; endExclusive: Date; days: number };

function calendarDate(value: string | Date): Date {
  const text = value instanceof Date && Number.isFinite(value.getTime()) ? value.toISOString().slice(0, 10) : value;
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) throw new Error('Dates must use YYYY-MM-DD');
  const result = new Date(text + 'T00:00:00.000Z');
  if (!Number.isFinite(result.getTime()) || result.toISOString().slice(0, 10) !== text) throw new Error('Invalid calendar date');
  return result;
}

/** API dates are inclusive UTC calendar dates; database queries use [from, endExclusive). */
export function dateRange(from: Date | string, to: Date | string): DateRange {
  const start = calendarDate(from), end = calendarDate(to);
  const days = (end.getTime() - start.getTime()) / DAY_MS + 1;
  if (days < 1 || days > 366) throw new Error('Date range must be ordered and contain 1–366 days');
  return { from: start, to: end, endExclusive: new Date(end.getTime() + DAY_MS), days };
}

export function previousRange(range: DateRange): DateRange {
  return dateRange(new Date(range.from.getTime() - range.days * DAY_MS), new Date(range.from.getTime() - DAY_MS));
}
export function defaultRange(now = new Date()): DateRange {
  return dateRange(new Date(now.getTime() - 6 * DAY_MS), now);
}
export function daysInRange(range: DateRange): string[] {
  return Array.from({ length: range.days }, (_, i) => new Date(range.from.getTime() + i * DAY_MS).toISOString().slice(0, 10));
}
export function percentageChange(current: number, previous: number): number | null {
  if (!Number.isFinite(current) || !Number.isFinite(previous)) throw new Error('Metrics must be finite');
  // A nonzero value from zero has no defined relative percentage, not an invented 100%.
  if (previous === 0) return current === 0 ? 0 : null;
  return Number((((current - previous) / Math.abs(previous)) * 100).toFixed(2));
}
