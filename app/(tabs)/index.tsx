import { useCallback, useEffect, useState } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useObserve } from 'expo-observe';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../components/Button';
import { BloodPressureCard, ReadingCard } from '../../components/ReadingVisuals';
import { Screen } from '../../components/Screen';
import { AppText, Caption, Eyebrow } from '../../components/Typography';
import { listRecentReadings } from '../../lib/readings';
import { getLatestBloodPressureEntry } from '../../lib/bloodPressure';
import { getProfile } from '../../lib/db';
import { cardShadow, iconSize, radius, spacing } from '../../lib/theme';
import { useAccessibility } from '../../lib/accessibility';
import type { BloodPressureEntry, Reading, Profile } from '../../lib/types';

export default function Dashboard() {
  const { colors } = useAccessibility();
  const { markInteractive } = useObserve();
  const [recent, setRecent] = useState<Reading[]>([]);
  const [latestBloodPressure, setLatestBloodPressure] = useState<BloodPressureEntry | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded) {
      markInteractive();
    }
  }, [loaded, markInteractive]);

  useFocusEffect(
    useCallback(() => {
      Promise.all([listRecentReadings(5), getLatestBloodPressureEntry(), getProfile()])
        .then(([readings, bloodPressure, p]) => {
          setRecent(readings);
          setLatestBloodPressure(bloodPressure);
          setProfile(p);
        })
        .finally(() => setLoaded(true));
    }, [])
  );

  const latest = recent[0] ?? null;
  const targetLow = profile?.target_low ?? 70;
  const targetHigh = profile?.target_high ?? 180;

  return (
    <>
      <Screen scroll style={styles.content}>
        <View style={styles.brandRow}>
          <Image
            source={require('../../assets/icon.png')}
            style={styles.logo}
            accessibilityLabel="VitalsTrack"
          />
          <View style={styles.brandText}>
            <AppText variant="title" bold>
              VitalsTrack
            </AppText>
            <Caption>Your private health logbook</Caption>
          </View>
        </View>

        <View style={styles.panel}>
          <Eyebrow style={styles.eyebrow}>Blood sugar</Eyebrow>
          {!loaded ? (
            <View style={[styles.placeholder, { backgroundColor: colors.surfaceMuted }]} />
          ) : latest ? (
            <ReadingCard
              reading={latest}
              targetLow={targetLow}
              targetHigh={targetHigh}
              showRange
              hero
            />
          ) : (
            <EmptyPanel icon="water-outline" text="No blood sugar readings yet." />
          )}
        </View>

        <View style={styles.panel}>
          <Eyebrow style={styles.eyebrow}>Blood pressure</Eyebrow>
          {!loaded ? (
            <View style={[styles.placeholder, { backgroundColor: colors.surfaceMuted }]} />
          ) : latestBloodPressure ? (
            <BloodPressureCard entry={latestBloodPressure} hero />
          ) : (
            <EmptyPanel icon="heart-outline" text="No blood pressure readings yet." />
          )}
        </View>

        {loaded ? (
          <Button
            title="Add reading"
            icon="add"
            onPress={() => router.push('/add-reading')}
            style={styles.addButton}
            hint="Record a blood sugar or blood pressure reading"
          />
        ) : null}
      </Screen>
    </>
  );
}

function EmptyPanel({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  const { colors } = useAccessibility();

  return (
    <View style={[styles.emptyCard, { backgroundColor: colors.surface }]}>
      <Ionicons name={icon} size={iconSize.xl} color={colors.textMuted} />
      <AppText variant="body" tone="muted" style={styles.emptyText}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
  },
  panel: {
    marginBottom: spacing.lg,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  brandText: {
    flex: 1,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
  },
  eyebrow: {
    marginBottom: spacing.sm,
  },
  placeholder: {
    height: 210,
    borderRadius: radius.lg,
  },
  emptyCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    ...cardShadow,
  },
  emptyTitle: {
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  emptyText: {
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  emptyButton: {
    marginTop: spacing.md,
    alignSelf: 'stretch',
  },
  addButton: {
    marginTop: spacing.lg,
  },
  secondaryReading: {
    marginTop: spacing.md,
  },
});
