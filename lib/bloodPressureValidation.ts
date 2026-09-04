export interface BloodPressureValidation {
  systolic?: string;
  diastolic?: string;
}

export function validateBloodPressure(
  systolic: number,
  diastolic: number
): BloodPressureValidation {
  const errors: BloodPressureValidation = {};

  if (!Number.isFinite(systolic) || systolic < 50 || systolic > 300) {
    errors.systolic = 'Enter a systolic value between 50 and 300.';
  }

  if (!Number.isFinite(diastolic) || diastolic < 20 || diastolic > 200) {
    errors.diastolic = 'Enter a diastolic value between 20 and 200.';
  }

  if (!errors.systolic && !errors.diastolic && systolic <= diastolic) {
    errors.systolic = 'Systolic must be higher than diastolic.';
  }

  return errors;
}