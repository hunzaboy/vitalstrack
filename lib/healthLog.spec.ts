import { describe, expect, it } from 'vitest';
import { bloodPressureStats, bloodPressureToLineData } from './chartData';
import type { BloodPressureEntry } from './types';

const entries: BloodPressureEntry[] = [
  { id: 1, systolic: 130, diastolic: 85, date: '2026-08-20T08:00:00.000Z', note: null },
  { id: 2, systolic: 120, diastolic: 80, date: '2026-08-21T08:00:00.000Z', note: null },
];

describe('blood pressure chart data', () => {
  it('calculates separate systolic and diastolic averages', () => {
    expect(bloodPressureStats(entries)).toEqual({
      count: 2,
      averageSystolic: 125,
      averageDiastolic: 82.5,
    });
  });

  it('sorts points chronologically and preserves both values', () => {
    const points = bloodPressureToLineData([entries[1], entries[0]]);
    expect(points.map((point) => [point.systolic, point.diastolic])).toEqual([
      [130, 85],
      [120, 80],
    ]);
  });

  it('labels a calendar day once when several BP readings share it', () => {
    const points = bloodPressureToLineData(
      [
        { ...entries[0], id: 3, date: '2026-08-20T20:00:00.000Z' },
        entries[1],
        entries[0],
      ],
      'days'
    );

    expect(points.map((point) => point.label)).toEqual(['20/8', '', '21/8']);
  });
});