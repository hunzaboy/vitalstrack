import { useCallback, useMemo, useState } from 'react';
import { View, SectionList, Pressable, StyleSheet, RefreshControl } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../components/Button';
import { ChoicePicker } from '../../components/ChoicePicker';
import { BloodPressureCard, ReadingCard } from '../../components/ReadingVisuals';
import { Screen } from '../../components/Screen';
import { AppText, Eyebrow, ScreenTitle } from '../../components/Typography';
import { listHealthLogEntries } from '../../lib/healthLog';
import { getProfile } from '../../lib/db';
import { iconSize, radius, spacing } from '../../lib/theme';
import { useAccessibility } from '../../lib/accessibility';
import { tapFeedback } from '../../lib/haptics';
import { formatDayLabel } from '../../lib/datetime';
import type { HealthLogEntry, Profile } from '../../lib/types';

interface Section {
  title: string;
  data: HealthLogEntry[];
}

type HistoryFilter = 'all' | HealthLogEntry['kind'];

const HISTORY_FILTERS = [
  { value: 'all' as const, label: 'All' },
  { value: 'blood_sugar' as const, label: 'Sugar' },
  { value: 'blood_pressure' as const, label: 'BP' },
];

/** Group readings under Today / Yesterday / weekday / date headings. */
function groupByDay(readings: HealthLogEntry[]): Section[] {
  const now = new Date();
  const sections: Section[] = [];
  for (const reading of readings) {
    const timestamp = reading.kind === 'blood_sugar' ? reading.entry.timestamp : reading.entry.date;
    const title = formatDayLabel(timestamp, now);
    const last = sections[sections.length - 1];
    if (last && last.title === title) last.data.push(reading);
    else sections.push({ title, data: [reading] });
  }
  return sections;
}

export default function History() {
  const { colors } = useAccessibility();
  const [readings, setReadings] = useState<HealthLogEntry[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<HistoryFilter>('all');

  const load = useCallback(() => {
    return Promise.all([listHealthLogEntries(), getProfile()])
      .then(([r, p]) => {
        setReadings(r);
        setProfile(p);
      })
      .finally(() => setLoaded(true));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const filteredReadings = useMemo(
    () => (filter === 'all' ? readings : readings.filter((reading) => reading.kind === filter)),
    [filter, readings]
  );
  const sections = useMemo(() => groupByDay(filteredReadings), [filteredReadings]);

  const targetLow = profile?.target_low ?? 70;
  const targetHigh = profile?.target_high ?? 180;

  return (
    <>
      <Screen>
        <View style={styles.header}>
          <ScreenTitle style={styles.title}>History</ScreenTitle>
          {filteredReadings.length > 0 ? (
            <AppText variant="body" tone="muted">
              {filteredReadings.length} {filteredReadings.length === 1 ? 'reading' : 'readings'}
            </AppText>
          ) : null}
        </View>

        <View style={styles.filter}>
          <ChoicePicker
            label="Filter"
            choices={HISTORY_FILTERS}
            value={filter}
            onChange={setFilter}
          />
        </View>

        <SectionList
          sections={sections}
          keyExtractor={(item) => `${item.kind}-${item.entry.id}`}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled={false}
          ListHeaderComponent={
            filteredReadings.length > 0 ? (
              <Button
                title="Add reading"
                icon="add"
                onPress={() => router.push('/add-reading')}
                style={styles.addButton}
              />
            ) : undefined
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load().finally(() => setRefreshing(false));
              }}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          renderSectionHeader={({ section }) => (
            <Eyebrow style={styles.sectionHeader}>{section.title}</Eyebrow>
          )}
          ListEmptyComponent={
            loaded ? (
              <View style={styles.empty}>
                <Ionicons name="list-outline" size={iconSize.xl} color={colors.textMuted} />
                <AppText variant="bodyLg" bold style={styles.emptyTitle}>
                  {filter === 'all'
                    ? 'No readings yet'
                    : filter === 'blood_sugar'
                      ? 'No blood sugar readings yet'
                      : 'No blood pressure readings yet'}
                </AppText>
                <AppText variant="body" tone="muted" style={styles.emptyText}>
                  {filter === 'all'
                    ? 'Readings you add will be listed here, newest first.'
                    : 'Try another filter or add a new reading.'}
                </AppText>
                <Button
                  title="Add your first reading"
                  icon="add"
                  onPress={() => router.push('/add-reading')}
                  style={styles.emptyButton}
                />
              </View>
            ) : undefined
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                tapFeedback();
                router.push(item.kind === 'blood_sugar' ? `/reading/${item.entry.id}` : `/blood-pressure/${item.entry.id}`);
              }}
              accessibilityRole="button"
              accessibilityHint="Opens this reading to edit or delete it"
              android_ripple={{ color: colors.surfaceRipple }}
              style={styles.row}
            >
              {/* Full "Today, 3:45 pm" on every row, not just the time: the
                  date heading scrolls out of view, and a row on its own — or
                  copied into a message to a doctor — has to say which day it
                  belongs to. */}
              {item.kind === 'blood_sugar' ? (
                <ReadingCard reading={item.entry} targetLow={targetLow} targetHigh={targetHigh} />
              ) : (
                <BloodPressureCard entry={item.entry} />
              )}
            </Pressable>
          )}
        />
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  title: {
    marginBottom: 0,
  },
  filter: {
    paddingHorizontal: spacing.lg,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
  },
  addButton: {
    marginBottom: spacing.xs,
  },
  emptyButton: {
    marginTop: spacing.md,
    alignSelf: 'stretch',
  },
  sectionHeader: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  row: {
    marginBottom: spacing.sm,
    borderRadius: radius.lg,
  },
  empty: {
    alignItems: 'center',
    marginTop: spacing.xl * 2,
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    marginTop: spacing.sm,
  },
  emptyText: {
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
