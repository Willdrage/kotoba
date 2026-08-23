import type { Card } from '../data/types';
import { endOfDay } from '../lib/dates';
import type { CardSchedule } from './scheduler';

/**
 * Cartes à réviser : échéance atteinte d'ici la fin de la journée, hors
 * suspendues (leeches), triées par échéance. FSRS planifie l'entretien de la
 * mémoire mais ne bride jamais l'avancement dans les blocs.
 */
export function dueCards(
  cards: readonly Card[],
  schedules: ReadonlyMap<string, CardSchedule>,
  now: Date,
): Card[] {
  const horizon = endOfDay(now).getTime();
  return cards
    .filter((c) => {
      const s = schedules.get(c.id);
      return s !== undefined && !s.suspended && s.due <= horizon;
    })
    .sort((a, b) => schedules.get(a.id)!.due - schedules.get(b.id)!.due);
}
