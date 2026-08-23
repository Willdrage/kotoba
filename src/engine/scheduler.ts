// Planification : FSRS (implémentation officielle ts-fsrs, paramètres par
// défaut publiés). L'état de chaque carte est recalculé en rejouant le
// journal d'événements — on peut changer d'algorithme sans perdre l'historique.
import { createEmptyCard, fsrs, generatorParameters, State } from 'ts-fsrs';
import type { Card as FsrsCard, Grade as FsrsGrade } from 'ts-fsrs';
import type { ReviewEvent } from '../data/types';

/** Une carte « ratée » (À revoir alors qu'elle était acquise) 6 fois est une leech. */
export const LEECH_LAPSES = 6;

export type CardState = 'new' | 'learning' | 'review' | 'relearning';

export interface CardSchedule {
  cardId: string;
  /** Prochaine échéance, ms epoch. */
  due: number;
  state: CardState;
  reps: number;
  /** Nombre d'oublis après acquisition (Again en état review). */
  lapses: number;
  /** Leech : suspendue et signalée, ne revient plus dans la file. */
  suspended: boolean;
  lastReview: number | null;
  stability: number;
  difficulty: number;
}

const STATE_NAMES: Record<State, CardState> = {
  [State.New]: 'new',
  [State.Learning]: 'learning',
  [State.Review]: 'review',
  [State.Relearning]: 'relearning',
};

const scheduler = fsrs(generatorParameters({ enable_fuzz: false }));

function toSchedule(cardId: string, c: FsrsCard): CardSchedule {
  return {
    cardId,
    due: new Date(c.due).getTime(),
    state: STATE_NAMES[c.state],
    reps: c.reps,
    lapses: c.lapses,
    suspended: c.lapses >= LEECH_LAPSES,
    lastReview: c.last_review ? new Date(c.last_review).getTime() : null,
    stability: c.stability,
    difficulty: c.difficulty,
  };
}

/** Rejoue le journal d'une seule carte (événements supposés triés). */
export function replayCard(cardId: string, events: readonly ReviewEvent[]): CardSchedule {
  let card: FsrsCard = createEmptyCard(new Date(events[0]?.timestamp ?? 0));
  for (const e of events) {
    card = scheduler.next(card, new Date(e.timestamp), e.grade as FsrsGrade).card;
  }
  return toSchedule(cardId, card);
}

/** Rejoue tout le journal → état de planification de chaque carte revue. */
export function replay(events: readonly ReviewEvent[]): Map<string, CardSchedule> {
  const byCard = new Map<string, ReviewEvent[]>();
  for (const e of events) {
    const list = byCard.get(e.cardId);
    if (list) list.push(e);
    else byCard.set(e.cardId, [e]);
  }
  const out = new Map<string, CardSchedule>();
  for (const [cardId, list] of byCard) {
    list.sort((a, b) => a.timestamp - b.timestamp || (a.id ?? 0) - (b.id ?? 0));
    out.set(cardId, replayCard(cardId, list));
  }
  return out;
}
