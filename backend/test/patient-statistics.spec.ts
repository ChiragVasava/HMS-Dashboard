import { dateRange } from '../src/common/date-range';
import { patientStatistics } from '../src/common/patient-statistics';
describe('new and returning patient classification', () => {
  const range = dateRange('2026-11-01', '2026-11-03');
  it('uses first-ever history outside the selected period', () => {
    const result = patientStatistics(range, [{ patientId: 'old', scheduledAt: new Date('2026-11-01T12:00Z') }], new Map([['old', new Date('2026-10-01')]]));
    expect(result.daily[0]).toEqual({ date: '2026-11-01', newPatients: 0, oldPatients: 1 });
  });
  it('deduplicates a new patient with multiple appointments on their first day', () => {
    const result = patientStatistics(range, [9, 11].map(hour => ({ patientId: 'new', scheduledAt: new Date(`2026-11-01T${String(hour).padStart(2, '0')}:00Z`) })), new Map([['new', new Date('2026-11-01T09:00Z')]]));
    expect(result.daily[0].newPatients).toBe(1); expect(result.totalPatients).toBe(1);
  });
  it('classifies later days as returning and includes zero-count days', () => {
    const result = patientStatistics(range, ['01', '02'].map(day => ({ patientId: 'p', scheduledAt: new Date(`2026-11-${day}T12:00Z`) })), new Map([['p', new Date('2026-11-01')]]));
    expect(result.daily.map(d => [d.newPatients, d.oldPatients])).toEqual([[1, 0], [0, 1], [0, 0]]);
    expect(result.totalPatients).toBe(1);
  });
});
