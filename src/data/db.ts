import Dexie, { type Table } from 'dexie';
import type { DaySessionRecord, ReviewEvent, SettingsRecord } from './types';

// Le contenu des decks est compilé dans le bundle (src/data/kana.ts) ;
// IndexedDB ne stocke que ce qui est produit par l'usage : le journal
// d'événements, les réglages et les sessions du jour.
export class KotobaDb extends Dexie {
  events!: Table<ReviewEvent, number>;
  settings!: Table<SettingsRecord, string>;
  daySessions!: Table<DaySessionRecord, string>;

  constructor() {
    super('kotoba');
    this.version(1).stores({
      events: '++id, cardId, timestamp',
      settings: 'id',
      daySessions: 'date',
    });
  }
}

export const db = new KotobaDb();
