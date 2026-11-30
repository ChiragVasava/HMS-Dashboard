import { DateRange, daysInRange } from './date-range';

type AppointmentDay = { patientId: string; scheduledAt: Date };
export function patientStatistics(range: DateRange, appointments: AppointmentDay[], firstEver: Map<string, Date>) {
  const buckets = new Map(daysInRange(range).map(day => [day, new Set<string>()]));
  for (const row of appointments) buckets.get(row.scheduledAt.toISOString().slice(0, 10))?.add(row.patientId);
  const patients = new Set<string>();
  const daily = [...buckets].map(([date, ids]) => {
    let newPatients = 0;
    for (const id of ids) {
      patients.add(id);
      if (firstEver.get(id)?.toISOString().slice(0, 10) === date) newPatients++;
    }
    return { date, newPatients, oldPatients: ids.size - newPatients };
  });
  return { totalPatients: patients.size, daily };
}
