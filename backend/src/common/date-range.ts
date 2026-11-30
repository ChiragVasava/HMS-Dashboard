export type DateRange = { from: Date; to: Date };

export function dateRange(from: Date | string, to: Date | string): DateRange {
  const start = new Date(from); const end = new Date(to);
  if (Number.isNaN(start.valueOf()) || Number.isNaN(end.valueOf()) || start > end) throw new Error('Invalid date range');
  return { from: start, to: end };
}

export function percentageChange(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100;
  return Number((((current - previous) / Math.abs(previous)) * 100).toFixed(2));
}
