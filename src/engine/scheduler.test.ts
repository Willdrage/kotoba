import { describe, expect, it } from 'vitest';
import type { Grade, ReviewEvent } from '../data/types';
import { LEECH_LAPSES, replay, replayCard } from './scheduler';

const T0 = Date.UTC(2026, 0, 5, 9, 0, 0);
const DAY = 86_400_000;

function ev(cardId: string, timestamp: number, grade: Grade): ReviewEvent {
  return { cardId, timestamp, grade, responseTimeMs: 1500, mode: 'qcm-kana-romaji' };
}

describe('replay FSRS', () => {
  it('retourne une map vide sans événements', () => {
    expect(replay([]).size).toBe(0);
  });

  it('planifie après une première bonne réponse', () => {
    const s = replayCard('kana:あ', [ev('kana:あ', T0, 3)]);
    expect(s.due).toBeGreaterThan(T0);
    expect(s.state).not.toBe('new');
    expect(s.reps).toBe(1);
    expect(s.suspended).toBe(false);
  });

  it('est déterministe et insensible à l’ordre des événements', () => {
    const events = [
      ev('kana:あ', T0, 3),
      ev('kana:あ', T0 + DAY, 3),
      ev('kana:あ', T0 + 4 * DAY, 2),
    ];
    const a = replay(events).get('kana:あ')!;
    const b = replay([...events].reverse()).get('kana:あ')!;
    expect(a).toEqual(b);
  });

  it('espace les échéances quand les réponses sont bonnes', () => {
    let t = T0;
    const events: ReviewEvent[] = [];
    for (let i = 0; i < 6; i++) {
      events.push(ev('kana:あ', t, 3));
      const due = replayCard('kana:あ', events).due;
      if (i === 5) {
        // après 6 répétitions correctes, l'échéance est à plusieurs jours
        expect(due - t).toBeGreaterThan(2 * DAY);
      }
      t = Math.max(due, t + 60_000);
    }
  });

  it('suspend une carte comme leech après 6 oublis', () => {
    const events: ReviewEvent[] = [];
    let t = T0;
    // acquisition initiale
    events.push(ev('kana:ね', t, 3));
    let s = replayCard('kana:ね', events);
    let guard = 0;
    while (s.lapses < LEECH_LAPSES && guard++ < 200) {
      // on attend l'échéance puis on rate, puis on ré-apprend
      t = Math.max(s.due, t + 60_000);
      const grade: Grade = s.state === 'review' ? 1 : 3;
      events.push(ev('kana:ね', t, grade));
      s = replayCard('kana:ね', events);
    }
    expect(s.lapses).toBeGreaterThanOrEqual(LEECH_LAPSES);
    expect(s.suspended).toBe(true);
  });
});
