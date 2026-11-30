import { dateRange, percentageChange, previousRange, daysInRange } from '../src/common/date-range';
describe('calculation utilities', () => {
  it('calculates positive and negative percentage changes', () => { expect(percentageChange(120, 100)).toBe(20); expect(percentageChange(85, 100)).toBe(-15); });
  it('returns null for an undefined zero baseline and zero for no change', () => { expect(percentageChange(5, 0)).toBeNull(); expect(percentageChange(0, 0)).toBe(0); });
  it('uses inclusive dates with an exclusive next-midnight database bound', () => { const r = dateRange('2024-02-28', '2024-02-29'); expect(r.days).toBe(2); expect(r.endExclusive.toISOString()).toBe('2024-03-01T00:00:00.000Z'); });
  it('computes a contiguous previous period of equal length across year boundaries', () => { const r = previousRange(dateRange('2026-01-01', '2026-01-07')); expect(r.from.toISOString().slice(0, 10)).toBe('2025-12-25'); expect(r.to.toISOString().slice(0, 10)).toBe('2025-12-31'); expect(r.days).toBe(7); });
  it.each([['2025-02-29', '2025-03-01'], ['2026-02-30', '2026-03-01'], ['bad', '2026-01-01'], ['2026-01-02', '2026-01-01'], ['2020-01-01', '2026-01-01']])('rejects invalid range %s to %s', (from, to) => expect(() => dateRange(from, to)).toThrow());
  it('fills every day', () => expect(daysInRange(dateRange('2026-01-01', '2026-01-03'))).toEqual(['2026-01-01', '2026-01-02', '2026-01-03']));
  it('rejects non-finite inputs', () => expect(() => percentageChange(Infinity, 5)).toThrow());
});
