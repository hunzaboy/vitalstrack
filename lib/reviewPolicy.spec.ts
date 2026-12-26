import { describe, expect, it } from 'vitest';
import { MIN_DAYS_BETWEEN_ASKS, MIN_DAYS_SINCE_INSTALL, MIN_ENTRIES, shouldAskForReview } from './reviewPolicy';
import type { ReviewState } from './reviewPolicy';

const now = new Date('2026-12-15T12:00:00Z');
const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();

const ready: ReviewState = {
  entryCount: MIN_ENTRIES,
  firstLaunchAt: daysAgo(MIN_DAYS_SINCE_INSTALL),
  lastAskedAt: null,
  lastAskedVersion: null,
  appVersion: '1.0.0',
  now,
};

describe('shouldAskForReview', () => {
  it('asks once someone has used the app enough', () => {
    expect(shouldAskForReview(ready)).toBe(true);
  });

  it('waits for enough entries', () => {
    expect(shouldAskForReview({ ...ready, entryCount: MIN_ENTRIES - 1 })).toBe(false);
  });

  it('waits a week after first launch', () => {
    expect(shouldAskForReview({ ...ready, firstLaunchAt: daysAgo(MIN_DAYS_SINCE_INSTALL - 1) })).toBe(false);
    expect(shouldAskForReview({ ...ready, firstLaunchAt: null })).toBe(false);
  });

  it('asks at most once per app version', () => {
    expect(
      shouldAskForReview({ ...ready, lastAskedVersion: '1.0.0', lastAskedAt: daysAgo(MIN_DAYS_BETWEEN_ASKS + 1) })
    ).toBe(false);
  });

  it('leaves a gap between asks even after an update', () => {
    expect(shouldAskForReview({ ...ready, lastAskedVersion: '0.9.0', lastAskedAt: daysAgo(30) })).toBe(false);
    expect(
      shouldAskForReview({ ...ready, lastAskedVersion: '0.9.0', lastAskedAt: daysAgo(MIN_DAYS_BETWEEN_ASKS) })
    ).toBe(true);
  });
});
