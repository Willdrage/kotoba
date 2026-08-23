import { describe, expect, it } from 'vitest';
import { KANA_CARDS } from '../data/kana';
import type { Grade, ReviewEvent } from '../data/types';
import { dueCards } from './queue';
import { replay } from './scheduler';

function ev(cardId: string, timestamp: number, grade: Grade): ReviewEvent {
  return { cardId, timestamp, grade, responseTimeMs: 1200, mode: 'qcm-kana-romaji' };
}

describe('cartes dues', () => {
  const now = new Date(2026, 3, 10, 18, 0, 0); // heure locale

  it('sans historique : rien à réviser', () => {
    expect(dueCards(KANA_CARDS, replay([]), now).length).toBe(0);
  });

  it('remonte les cartes échues, triées par échéance', () => {
    const past = now.getTime() - 10 * 86_400_000;
    const events = [
      ev('kana:あ', past, 3),
      ev('kana:い', past + 1000, 3),
      ev('kana:う', past + 2000, 4),
    ];
    const schedules = replay(events);
    const due = dueCards(KANA_CARDS, schedules, now);
    expect(due.length).toBeGreaterThan(0);
    const dues = due.map((c) => schedules.get(c.id)!.due);
    expect([...dues].sort((a, b) => a - b)).toEqual(dues);
  });

  it('n’inclut pas une carte revue à l’instant', () => {
    const events = [ev('kana:あ', now.getTime() - 5000, 4)];
    const due = dueCards(KANA_CARDS, replay(events), now);
    expect(due.some((c) => c.id === 'kana:あ')).toBe(false);
  });

  it('exclut les cartes suspendues (leech)', () => {
    const events: ReviewEvent[] = [ev('kana:ね', Date.UTC(2026, 0, 5), 3)];
    let schedules = replay(events);
    let guard = 0;
    while (!schedules.get('kana:ね')!.suspended && guard++ < 200) {
      const s = schedules.get('kana:ね')!;
      const t = Math.max(s.due, events[events.length - 1].timestamp + 60_000);
      events.push(ev('kana:ね', t, s.state === 'review' ? 1 : 3));
      schedules = replay(events);
    }
    expect(schedules.get('kana:ね')!.suspended).toBe(true);
    expect(dueCards(KANA_CARDS, schedules, now).some((c) => c.id === 'kana:ね')).toBe(false);
  });
});
