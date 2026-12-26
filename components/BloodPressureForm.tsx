import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { Field } from './Field';
import { DateTimeField } from './DateTimeField';
import { Button } from './Button';
import { AppText, Eyebrow } from './Typography';
import { useSnackbar } from './Snackbar';
import { useAccessibility } from '../lib/accessibility';
import { spacing, radius, cardShadow } from '../lib/theme';
import { validateBloodPressure } from '../lib/bloodPressureValidation';
import type { BloodPressureEntry } from '../lib/types';

interface BloodPressureFormProps {
  initial?: BloodPressureEntry;
  onSubmit: (data: { systolic: number; diastolic: number; date: string; note: string | null }) => Promise<void>;
  onDelete?: () => void;
  submitLabel: string;
}

export function BloodPressureForm({ initial, onSubmit, onDelete, submitLabel }: BloodPressureFormProps) {
  const { colors } = useAccessibility();
  const snackbar = useSnackbar();
  const scroller = useRef<ScrollViewInstance>(null);
  const [systolic, setSystolic] = useState(initial ? String(initial.systolic) : '');
  const [diastolic, setDiastolic] = useState(initial ? String(initial.diastolic) : '');
  const [date, setDate] = useState(initial?.date ?? new Date().toISOString());
  const [note, setNote] = useState(initial?.note ?? '');
  const [error, setError] = useState<{ systolic?: string; diastolic?: string }>({});
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    const systolicValue = Number.parseInt(systolic, 10);
    const diastolicValue = Number.parseInt(diastolic, 10);
    const nextError = validateBloodPressure(systolicValue, diastolicValue);

    if (Object.keys(nextError).length > 0) {
      setError(nextError);
      scroller.current?.scrollTo({ y: 0, animated: true });
      snackbar.show('Check the blood pressure values.', { kind: 'error' });
      return;
    }

    setError({});
    setSaving(true);
    try {
      await onSubmit({
        systolic: systolicValue,
        diastolic: diastolicValue,
        date,
        note: note.trim() || null,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        ref={scroller}
        style={[styles.flex, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <AppText variant="body" tone="muted" style={styles.intro}>
          Record the two numbers shown on your blood pressure monitor.
        </AppText>

        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Field
            label="Systolic (top number)"
            value={systolic}
            onChangeText={(value) => {
              setSystolic(value);
              if (error.systolic) setError({});
            }}
            keyboardType="number-pad"
            placeholder="e.g. 120"
            error={error.systolic}
            autoFocus={!initial}
            returnKeyType="next"
            maxLength={3}
            suffix="mmHg"
          />
          <Field
            label="Diastolic (bottom number)"
            value={diastolic}
            onChangeText={(value) => {
              setDiastolic(value);
              if (error.diastolic || error.systolic) setError({});
            }}
            keyboardType="number-pad"
            placeholder="e.g. 80"
            error={error.diastolic}
            returnKeyType="done"
            maxLength={3}
            suffix="mmHg"
          />
          <DateTimeField label="Date and time" value={date} onChange={setDate} noFuture />
        </View>

        <Eyebrow style={styles.optionalLabel}>Optional details</Eyebrow>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Field label="Note" value={note} onChangeText={setNote} multiline placeholder="e.g. rested for 5 minutes" />
        </View>

        <Button title={submitLabel} onPress={handleSubmit} loading={saving} icon="checkmark" hint="Saves this blood pressure reading to your log" />
        {onDelete ? <Button title="Delete this reading" onPress={onDelete} variant="quiet" icon="trash-outline" /> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  intro: { marginBottom: spacing.md },
  optionalLabel: { marginTop: spacing.lg, marginBottom: spacing.sm },
  card: { borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.lg, ...cardShadow },
});