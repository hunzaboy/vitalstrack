import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { BloodPressureForm } from '../../components/BloodPressureForm';
import { AppText } from '../../components/Typography';
import { useSnackbar } from '../../components/Snackbar';
import {
  addBloodPressureEntry,
  deleteBloodPressureEntry,
  getBloodPressureEntry,
  updateBloodPressureEntry,
} from '../../lib/bloodPressure';
import { useAccessibility } from '../../lib/accessibility';
import { spacing } from '../../lib/theme';
import type { BloodPressureEntry } from '../../lib/types';

export default function EditBloodPressureScreen() {
  const { colors } = useAccessibility();
  const snackbar = useSnackbar();
  const { id } = useLocalSearchParams<{ id: string }>();
  const entryId = Number(id);
  const [entry, setEntry] = useState<BloodPressureEntry | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getBloodPressureEntry(entryId).then(setEntry).finally(() => setLoaded(true));
  }, [entryId]);

  if (!loaded) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!entry) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <AppText variant="bodyLg" tone="muted">
          This blood pressure reading is no longer in your log.
        </AppText>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert('Delete this reading?', 'It will be removed from your log.', [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteBloodPressureEntry(entryId);
          router.back();
          snackbar.show('Blood pressure deleted.', {
            kind: 'success',
            action: {
              label: 'Undo',
              onPress: async () => {
                await addBloodPressureEntry({
                  systolic: entry.systolic,
                  diastolic: entry.diastolic,
                  date: entry.date,
                  note: entry.note,
                });
              },
            },
          });
        },
      },
    ]);
  };

  return (
    <BloodPressureForm
      initial={entry}
      submitLabel="Save changes"
      onDelete={handleDelete}
      onSubmit={async (data) => {
        await updateBloodPressureEntry(entryId, data);
        router.back();
        snackbar.show('Changes saved.', { kind: 'success' });
      }}
    />
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
});
