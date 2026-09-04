import { getDatabase } from './db';
import type { BloodPressureEntry } from './types';
import { validateBloodPressure } from './bloodPressureValidation';

export interface NewBloodPressureEntry {
  systolic: number;
  diastolic: number;
  date: string;
  note: string | null;
}

export async function listBloodPressureEntries(): Promise<BloodPressureEntry[]> {
  const db = await getDatabase();
  return db.getAllAsync<BloodPressureEntry>(
    'SELECT id, systolic, diastolic, date, note FROM bp_log ORDER BY date DESC'
  );
}

export async function listBloodPressureEntriesInRange(
  startIso: string,
  endIso: string
): Promise<BloodPressureEntry[]> {
  const db = await getDatabase();
  return db.getAllAsync<BloodPressureEntry>(
    'SELECT id, systolic, diastolic, date, note FROM bp_log WHERE date >= ? AND date <= ? ORDER BY date ASC',
    startIso,
    endIso
  );
}

export async function getBloodPressureEntry(id: number): Promise<BloodPressureEntry | null> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<BloodPressureEntry>(
    'SELECT id, systolic, diastolic, date, note FROM bp_log WHERE id = ?',
    id
  );
  return rows[0] ?? null;
}

export async function getLatestBloodPressureEntry(): Promise<BloodPressureEntry | null> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<BloodPressureEntry>(
    'SELECT id, systolic, diastolic, date, note FROM bp_log ORDER BY date DESC LIMIT 1'
  );
  return rows[0] ?? null;
}

export async function addBloodPressureEntry(entry: NewBloodPressureEntry): Promise<number> {
  const errors = validateBloodPressure(entry.systolic, entry.diastolic);
  if (Object.keys(errors).length > 0) {
    throw new Error(Object.values(errors).join(' '));
  }

  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO bp_log (systolic, diastolic, date, note) VALUES (?, ?, ?, ?)',
    entry.systolic,
    entry.diastolic,
    entry.date,
    entry.note
  );
  return result.lastInsertRowId;
}

export async function updateBloodPressureEntry(
  id: number,
  entry: NewBloodPressureEntry
): Promise<void> {
  const errors = validateBloodPressure(entry.systolic, entry.diastolic);
  if (Object.keys(errors).length > 0) {
    throw new Error(Object.values(errors).join(' '));
  }

  const db = await getDatabase();
  await db.runAsync(
    'UPDATE bp_log SET systolic = ?, diastolic = ?, date = ?, note = ? WHERE id = ?',
    entry.systolic,
    entry.diastolic,
    entry.date,
    entry.note,
    id
  );
}

export async function deleteBloodPressureEntry(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM bp_log WHERE id = ?', id);
}