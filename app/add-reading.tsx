import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { ReadingForm } from '../components/ReadingForm';
import { BloodPressureForm } from '../components/BloodPressureForm';
import { ChoicePicker } from '../components/ChoicePicker';
import { useSnackbar } from '../components/Snackbar';
import { addReading } from '../lib/readings';
import { addBloodPressureEntry } from '../lib/bloodPressure';
import { getProfile } from '../lib/db';
import { savePhotoFromUri } from '../lib/photos';
import { maybeRequestReview } from '../lib/review';
import { useAccessibility } from '../lib/accessibility';
import type { GlucoseUnit } from '../lib/types';

type LogType = 'blood_sugar' | 'blood_pressure';

const LOG_TYPES = [
  { value: 'blood_sugar' as const, label: 'Blood sugar' },
  { value: 'blood_pressure' as const, label: 'Blood pressure' },
];

export default function AddReadingScreen() {
  const { colors } = useAccessibility();
  const snackbar = useSnackbar();
  const [unit, setUnit] = useState<GlucoseUnit | null>(null);
  const [logType, setLogType] = useState<LogType>('blood_sugar');

  useEffect(() => {
    getProfile().then((profile) => setUnit(profile?.unit ?? 'mg/dL'));
  }, []);

  if (!unit) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={[styles.chooser, { backgroundColor: colors.background }]}>
        <ChoicePicker label="What are you logging?" choices={LOG_TYPES} value={logType} onChange={setLogType} />
      </View>
      {logType === 'blood_pressure' ? (
        <BloodPressureForm
          submitLabel="Save reading"
          onSubmit={async (data) => {
            await addBloodPressureEntry(data);
            router.back();
            snackbar.show('Blood pressure saved.', { kind: 'success' });
            void maybeRequestReview();
          }}
        />
      ) : (
        <ReadingForm
          unit={unit}
          submitLabel="Save reading"
          onSubmit={async (data) => {
            const photoUri = data.photoUri ? await savePhotoFromUri(data.photoUri) : null;
            await addReading({ ...data, photo_uri: photoUri });
            router.back();
            snackbar.show('Reading saved.', { kind: 'success' });
            void maybeRequestReview();
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  chooser: { paddingHorizontal: 24, paddingTop: 18 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
