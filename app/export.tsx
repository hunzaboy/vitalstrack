import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ChoicePicker } from '../components/ChoicePicker';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { AppText } from '../components/Typography';
import { useSnackbar } from '../components/Snackbar';
import { listReadingsInRange, listReadings } from '../lib/readings';
import { listBloodPressureEntries, listBloodPressureEntriesInRange } from '../lib/bloodPressure';
import { getProfile } from '../lib/db';
import { prepareBloodPressurePdf, prepareReadingsPdf } from '../lib/export';
import { useExportDelivery } from '../lib/useExportDelivery';
import { useAccessibility } from '../lib/accessibility';
import { cardShadow, iconSize, radius, spacing } from '../lib/theme';
import type { BloodPressureEntry, Reading } from '../lib/types';

type RangeOption = '7' | '30' | '90' | 'all';

const RANGE_CHOICES: { value: RangeOption; label: string }[] = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
  { value: 'all', label: 'All time' },
];

export default function ExportScreen() {
  const { colors } = useAccessibility();
  const snackbar = useSnackbar();
  const { deliver } = useExportDelivery();
  const [range, setRange] = useState<RangeOption>('30');
  const [busy, setBusy] = useState(false);

  function getReadingsForRange(kind: 'blood_sugar'): Promise<Reading[]>;
  function getReadingsForRange(kind: 'blood_pressure'): Promise<BloodPressureEntry[]>;
  async function getReadingsForRange(kind: 'blood_sugar' | 'blood_pressure') {
    if (range === 'all') {
      return kind === 'blood_sugar' ? listReadings() : listBloodPressureEntries();
    }
    const days = parseInt(range, 10);
    const start = new Date();
    start.setDate(start.getDate() - days);
    return kind === 'blood_sugar'
      ? listReadingsInRange(start.toISOString(), new Date().toISOString())
      : listBloodPressureEntriesInRange(start.toISOString(), new Date().toISOString());
  }

  const run = async (kind: 'blood_sugar' | 'blood_pressure') => {
    setBusy(true);
    try {
      const profile = await getProfile();
      if (kind === 'blood_sugar') {
        const readings = await getReadingsForRange(kind);
        if (readings.length === 0) {
          snackbar.show('There are no blood sugar readings in this date range.', { kind: 'error' });
          return;
        }
        await deliver(await prepareReadingsPdf(readings, profile), 'Blood sugar PDF report');
      } else {
        const bloodPressure = await getReadingsForRange(kind);
        if (bloodPressure.length === 0) {
          snackbar.show('There are no blood pressure readings in this date range.', { kind: 'error' });
          return;
        }
        await deliver(await prepareBloodPressurePdf(bloodPressure, profile), 'Blood pressure PDF report');
      }
    } catch (error) {
      snackbar.show(
        error instanceof Error ? error.message : 'Could not save the file. Please try again.',
        { kind: 'error' }
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll header style={styles.content}>
      <View style={[styles.introCard, { backgroundColor: colors.primarySoft }]}>
        <Ionicons name="lock-closed-outline" size={iconSize.lg} color={colors.primaryDark} />
        <AppText variant="title" bold style={[styles.title, { color: colors.primaryDark }]}>
          A report you control
        </AppText>
        <AppText variant="body" tone="muted">
          Choose a folder on your phone. Nothing is uploaded by VitalsTrack.
        </AppText>
      </View>

      <View style={[styles.optionsCard, { backgroundColor: colors.surface }]}>
        <ChoicePicker label="Date range" choices={RANGE_CHOICES} value={range} onChange={setRange} />

        <Button
          title="Save blood sugar PDF"
          icon="document-text-outline"
          onPress={() => run('blood_sugar')}
          loading={busy}
          disabled={busy}
          hint="Save a blood sugar report grouped by day"
        />
        <Button
          title="Save blood pressure PDF"
          icon="document-text-outline"
          onPress={() => run('blood_pressure')}
          loading={busy}
          disabled={busy}
          hint="Save a blood pressure report grouped by day"
          style={styles.secondButton}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
  },
  introCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  title: {
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  optionsCard: {
    borderRadius: radius.lg,
    padding: spacing.md,
    ...cardShadow,
  },
  secondButton: {
    marginTop: spacing.sm,
  },
});
