import { dateRange, percentageChange } from '../src/common/date-range';

describe('calculation utilities', () => {
  it('calculates percentage deltas', () => { expect(percentageChange(120, 100)).toBe(20); expect(percentageChange(85, 100)).toBe(-15); });
  it('handles zero baseline and validates dates', () => { expect(percentageChange(5, 0)).toBe(100); expect(percentageChange(0, 0)).toBe(0); expect(() => dateRange('2025-02-02', '2025-02-01')).toThrow(); });
  it('returns an inclusive range boundary pair', () => { const result = dateRange('2025-01-01', '2025-01-31'); expect(result.from.toISOString()).toContain('2025-01-01'); expect(result.to.toISOString()).toContain('2025-01-31'); });
});
