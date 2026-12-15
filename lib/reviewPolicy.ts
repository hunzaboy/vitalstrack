/**
 * When to show the in-app review prompt. Pure, so it can be tested without
 * native modules; lib/review.ts does the reading, writing and asking.
 *
 * Store rules: never gate the prompt behind "do you like the app?", never
 * offer anything for a review. Google also rate-limits the sheet itself, so a
 * call may show nothing; these rules just stop us from asking too eagerly.
 */

/** Entries (blood sugar + blood pressure) logged before we ever ask. */
export const MIN_ENTRIES = 10;
/** Days since first launch before we ever ask. */
export const MIN_DAYS_SINCE_INSTALL = 7;
/** Days between asks, even across app versions. */
export const MIN_DAYS_BETWEEN_ASKS = 120;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface ReviewState {
  entryCount: number;
  firstLaunchAt: string | null;
  lastAskedAt: string | null;
  lastAskedVersion: string | null;
  appVersion: string;
  now: Date;
}

function daysSince(iso: string, now: Date): number {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return 0;
  return (now.getTime() - then) / DAY_MS;
}

export function shouldAskForReview(state: ReviewState): boolean {
  if (state.entryCount < MIN_ENTRIES) return false;
  if (!state.firstLaunchAt || daysSince(state.firstLaunchAt, state.now) < MIN_DAYS_SINCE_INSTALL) return false;
  if (state.lastAskedVersion === state.appVersion) return false;
  if (state.lastAskedAt && daysSince(state.lastAskedAt, state.now) < MIN_DAYS_BETWEEN_ASKS) return false;
  return true;
}
