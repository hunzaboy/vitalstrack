import { describe, expect, it } from 'vitest';
import { validateBloodPressure } from './bloodPressureValidation';

describe('validateBloodPressure', () => {
  it('accepts a plausible reading', () => {
    expect(validateBloodPressure(120, 80)).toEqual({});
  });

  it('requires systolic to be higher than diastolic', () => {
    expect(validateBloodPressure(80, 120)).toEqual({
      systolic: 'Systolic must be higher than diastolic.',
    });
  });

  it('rejects values outside the entry bounds', () => {
    expect(validateBloodPressure(40, 210)).toEqual({
      systolic: 'Enter a systolic value between 50 and 300.',
      diastolic: 'Enter a diastolic value between 20 and 200.',
    });
  });
});