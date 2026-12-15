import { Linking, Platform } from 'react-native';
import Constants from 'expo-constants';
import * as StoreReview from 'expo-store-review';
import { getDatabase, getAppState, setAppState } from './db';
import { shouldAskForReview } from './reviewPolicy';

const ANDROID_PACKAGE = 'com.hunzaboy.sugartrack';
const PLAY_STORE_APP_URL = `market://details?id=${ANDROID_PACKAGE}`;
const PLAY_STORE_WEB_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;

/** Lets the save confirmation and the screen change finish before the sheet appears. */
const PROMPT_DELAY_MS = 1500;

/** Settings shows "Rate VitalsTrack" only where we have a store listing. */
export const canOpenStoreListing = Platform.OS === 'android';

function appVersion(): string {
  return Constants.expoConfig?.version ?? 'unknown';
}

async function countEntries(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ total: number }>(
    'SELECT (SELECT COUNT(*) FROM readings) + (SELECT COUNT(*) FROM bp_log) AS total'
  );
  return row?.total ?? 0;
}

/**
 * Call after a successful save. Shows Google's in-app review sheet if the
 * person has used the app enough and we haven't asked recently. Never throws:
 * a review prompt must not break saving a reading.
 */
export async function maybeRequestReview(): Promise<void> {
  try {
    const [entryCount, firstLaunchAt, lastAskedAt, lastAskedVersion] = await Promise.all([
      countEntries(),
      getAppState('first_launch_at'),
      getAppState('review_last_asked_at'),
      getAppState('review_last_asked_version'),
    ]);
    const version = appVersion();
    if (!shouldAskForReview({ entryCount, firstLaunchAt, lastAskedAt, lastAskedVersion, appVersion: version, now: new Date() })) {
      return;
    }
    if (!(await StoreReview.isAvailableAsync())) return;

    // Record first: Google may silently decline to show the sheet, and we
    // still don't want to retry on every save.
    await setAppState('review_last_asked_at', new Date().toISOString());
    await setAppState('review_last_asked_version', version);

    await new Promise((resolve) => setTimeout(resolve, PROMPT_DELAY_MS));
    await StoreReview.requestReview();
  } catch {
    // Ignore: the prompt is optional.
  }
}

/** Opens the Play Store listing, for the "Rate VitalsTrack" button in Settings. */
export async function openStoreListing(): Promise<boolean> {
  try {
    await Linking.openURL(PLAY_STORE_APP_URL);
    return true;
  } catch {
    try {
      await Linking.openURL(PLAY_STORE_WEB_URL);
      return true;
    } catch {
      return false;
    }
  }
}
