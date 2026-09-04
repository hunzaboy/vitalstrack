import { listBloodPressureEntries } from './bloodPressure';
import { listReadings } from './readings';
import type { HealthLogEntry } from './types';

export async function listHealthLogEntries(): Promise<HealthLogEntry[]> {
  const [readings, bloodPressure] = await Promise.all([listReadings(), listBloodPressureEntries()]);
  return [
    ...readings.map((entry) => ({ kind: 'blood_sugar' as const, entry })),
    ...bloodPressure.map((entry) => ({ kind: 'blood_pressure' as const, entry })),
  ].sort((a, b) => {
    const aDate = a.kind === 'blood_sugar' ? a.entry.timestamp : a.entry.date;
    const bDate = b.kind === 'blood_sugar' ? b.entry.timestamp : b.entry.date;
    return new Date(bDate).getTime() - new Date(aDate).getTime();
  });
}