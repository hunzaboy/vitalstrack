import type { UpdateStatus } from '../modules/app-update';

/**
 * When to open Google's update sheet by ourselves. Pure, so it can be tested
 * without native modules. Settings always offers the update regardless.
 */

/** Days before we offer an update again after showing the sheet. */
export const MIN_DAYS_BETWEEN_PROMPTS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

export function shouldPromptForUpdate(status: UpdateStatus, lastPromptedAt: string | null, now: Date): boolean {
  if (status !== 'available') return false;
  if (!lastPromptedAt) return true;
  const last = new Date(lastPromptedAt).getTime();
  // Unreadable, or in the future because the phone's clock was changed.
  if (Number.isNaN(last) || last > now.getTime()) return true;
  return now.getTime() - last >= MIN_DAYS_BETWEEN_PROMPTS * DAY_MS;
}
