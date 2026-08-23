import { db } from '../data/db';
import type { SettingsRecord } from '../data/types';
import { addDays, dateKey } from './dates';

export const DEFAULT_NEW_PER_DAY = 12;

/** Charge les réglages ; au premier lancement, initialise départ = J+90. */
export async function loadSettings(now = new Date()): Promise<SettingsRecord> {
  const existing = await db.settings.get('app');
  if (existing) return existing;
  const record: SettingsRecord = {
    id: 'app',
    departureDate: dateKey(addDays(now, 90)),
    startDate: dateKey(now),
    newCardsPerDay: DEFAULT_NEW_PER_DAY,
    lastExportAt: null,
  };
  await db.settings.put(record);
  return record;
}

export async function saveSettings(record: SettingsRecord): Promise<void> {
  await db.settings.put(record);
}
