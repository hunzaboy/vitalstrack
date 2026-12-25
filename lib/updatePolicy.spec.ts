import { describe, expect, it } from 'vitest';
import { MIN_DAYS_BETWEEN_PROMPTS, shouldPromptForUpdate } from './updatePolicy';

const now = new Date('2026-12-25T12:00:00Z');
const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();

describe('shouldPromptForUpdate', () => {
  it('prompts the first time an update is available', () => {
    expect(shouldPromptForUpdate('available', null, now)).toBe(true);
  });

  it('stays quiet when there is nothing to start', () => {
    expect(shouldPromptForUpdate('none', null, now)).toBe(false);
    expect(shouldPromptForUpdate('downloading', null, now)).toBe(false);
    expect(shouldPromptForUpdate('downloaded', null, now)).toBe(false);
  });

  it('waits a week before offering again', () => {
    expect(shouldPromptForUpdate('available', daysAgo(MIN_DAYS_BETWEEN_PROMPTS - 1), now)).toBe(false);
    expect(shouldPromptForUpdate('available', daysAgo(MIN_DAYS_BETWEEN_PROMPTS), now)).toBe(true);
  });

  it('is not silenced by a bad or future date', () => {
    expect(shouldPromptForUpdate('available', 'nonsense', now)).toBe(true);
    expect(shouldPromptForUpdate('available', daysAgo(-30), now)).toBe(true);
  });
});
